// @vitest-environment jsdom
// The labels of the rig on a phone and on a wide stage, the three activities, and each section of the lesson drawing itself.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { figures } from '../Figures';
import Lab from '../Lab';
import { lesson } from '../lesson';
import { solved } from '../content';
import { RIG_H, RIG_W, Rig } from '../Rig';
import type { RigProps } from '../Rig';
import { TryTwoDof } from '../TryTwoDof';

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
const pairCase = { masses: ['2.00 kg', '2.00 kg'], springs: { left: '800 N/m' } } as const;
const machineCase = { masses: ['20.0 kg', '4.00 kg'], walls: 1, small: true } as const;
const CASES: Omit<RigProps, 'u'>[] = [
  ...[-10, 0, 10].flatMap((x1Mm) => [-10, 0, 10].map((x2Mm) => ({ ...pairCase, x1Mm, x2Mm }))),
  ...[-15, 0, 15].flatMap((x1Mm) => [-25, 25].map((x2Mm) => ({ ...machineCase, x1Mm, x2Mm, force: Math.sign(x1Mm) || 1 }))),
  { x1Mm: 0, x2Mm: 0, walls: 1, springs: { left: '2400 N/m', middle: '1200 N/m' }, masses: ['3 kg', '1.5 kg'], named: true },
  { x1Mm: 0, x2Mm: 0, walls: 1, small: true, force: 1, springs: { left: '540 kN/m', middle: 'k₂' }, masses: ['150 kg', 'm₂'], named: true },
  { x1Mm: 10, x2Mm: -10, springs: { left: 'kA', middle: 'kc', right: 'kB' }, masses: ['1', '2'], named: true },
];
describe('labels of the rig', () => {
  for (const px of [270, 296, 520]) it(`stay inside the stage and apart at ${px} px`, () => {
    for (const c of CASES) {
      const all = boxes(px, c), height = (RIG_H * px) / RIG_W;
      for (const b of all) { expect(b.x0, b.name).toBeGreaterThanOrEqual(0); expect(b.x1, b.name).toBeLessThanOrEqual(px); expect(b.y0, b.name).toBeGreaterThanOrEqual(0); expect(b.y1, b.name).toBeLessThanOrEqual(height); }
      all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1, `${a.name} on ${b.name}, ${px} px`).toBe(false)));
    }
  });
  it('keeps the two blocks apart and inside the walls at the largest swings', () => {
    for (const c of CASES) {
      const { container } = render(<svg><Rig {...c} u={1} /></svg>);
      const [a, b] = [...container.querySelectorAll('[data-block] rect')].map((r) => ({ from: Number(r.getAttribute('x')), to: Number(r.getAttribute('x')) + Number(r.getAttribute('width')) }));
      expect(a!.from).toBeGreaterThan(30);
      expect(b!.from - a!.to).toBeGreaterThan(14);
      expect(b!.to).toBeLessThan(290);
      cleanup();
    }
  });
});

const says = () => screen.getByTestId('v05-says').textContent;
const GUESSES = [['My guess: which way will be faster?', 'Together'], ['My guess: what will the right mass do?', 'Stays still'], ['My guess: what will the small spring do?', 'One setting is best']] as const;
const guess = (activity: 1 | 2 | 3) => { const [legend, option] = GUESSES[activity - 1]!; fireEvent.click(within(screen.getByRole('group', { name: legend })).getByRole('radio', { name: option })); };
const root = () => screen.getByTestId('v05-experiment');
const open = () => render(createElement(MemoryRouter, null, createElement(TryTwoDof)));
const step = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const click = (id: string) => fireEvent.click(screen.getByTestId(id));
const type = (value: string) => fireEvent.change(within(screen.getByTestId('v05-time')).getByRole('textbox'), { target: { value } });
const rig = () => [screen.getByTestId('v05-rig').getAttribute('data-x1'), screen.getByTestId('v05-rig').getAttribute('data-x2')];
const series = (id: string) => [...screen.getByTestId(id).querySelectorAll('[data-series]')].map((g) => g.getAttribute('data-series'));

describe('the two ways it swings', () => {
  it('starts with both masses pulled together and an empty time axis', () => {
    open();
    expect(rig()).toEqual(['10.000', '10.000']);
    expect(screen.getByTestId('v05-trace').querySelectorAll('[data-series] path')).toHaveLength(2);
    expect([...screen.getByTestId('v05-trace').querySelectorAll('[data-series] path')].map((p) => p.getAttribute('d'))).toEqual(['', '']);
    expect(says()).toBe('');
    expect(screen.getByTestId('v05-rate-badge').textContent).toBe('Slowed 4 times');
  });
  it('speaks for each start once its axis is complete, keeps the first faint and then counts as explored', () => {
    open();
    guess(1);
    type('1.257');
    expect(says()).toBe('Together they swing 3.18 times a second, and the middle spring is never stretched.');
    expect(screen.getByTestId('v05-end').textContent).toContain('Press Reset this');
    expect(screen.getByTestId('v05-play').getAttribute('aria-disabled')).toBe('true');
    expect(root().getAttribute('data-explored')).toBe('false');
    fireEvent.click(within(screen.getByRole('group', { name: 'Start' })).getByRole('radio', { name: 'Opposite' }));
    expect(rig()).toEqual(['10.000', '-10.000']);
    expect(says()).toBe('');
    expect(series('v05-trace')).toEqual(['Mass 2, together', 'Mass 1, together', 'Mass 2', 'Mass 1']);
    expect(screen.getByTestId('v05-trace').querySelectorAll('[data-faint]')).toHaveLength(2);
    type('1.257');
    expect(says()).toBe('Opposite, with the middle spring working, they swing 4.77 times a second.');
    expect(root().getAttribute('data-explored')).toBe('true');
    click('v05-reset');
    expect(series('v05-trace')).toHaveLength(2);
    expect(root().getAttribute('data-explored')).toBe('false');
  });
});

describe('the guess stays optional', () => {
  it('puts the guess above the stage, keeps it optional, and shows what answers it only after a guess or the action', () => {
    const answers = () => ['v05-equation', 'v05-node', 'v05-shares', 'v05-parts', 'v05-nine', 'v05-response', 'v05-still', 'v05-sides', 'v05-table'].filter((id) => screen.queryByTestId(id));
    const more = () => { const summary = screen.getByText('More'); (summary.parentElement as HTMLDetailsElement).open = true; fireEvent(summary.parentElement!, new Event('toggle')); };
    const names = ['1. Find the two ways it swings', '2. Pull one mass only', '3. Tune the absorber'];
    const to = (activity: 1 | 2 | 3) => { if (activity > 1) step(names[activity - 1]!); more(); };
    const spring = (k: number) => fireEvent.change(screen.getByTestId('v05-spring'), { target: { value: String(k) } });
    const act = [
      () => { type('1.257'); fireEvent.click(within(screen.getByRole('group', { name: 'Start' })).getByRole('radio', { name: 'Opposite' })); type('1.257'); },
      () => { fireEvent.change(screen.getByTestId('v05-pull'), { target: { value: '8' } }); type('0.4'); },
      () => { for (const k of [1100, 1700, 1600]) spring(k); },
    ];
    const shown = [['v05-equation', 'v05-node', 'v05-table'], ['v05-shares', 'v05-parts', 'v05-table'], ['v05-nine', 'v05-response', 'v05-still', 'v05-sides']];
    for (const activity of [1, 2, 3] as const) {
      const first = open();
      to(activity);
      expect(screen.getByRole('group', { name: GUESSES[activity - 1]![0] }).compareDocumentPosition(screen.getByTestId('v05-rig')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(answers()).toEqual([]);
      act[activity - 1]!();
      expect(answers()).toEqual(shown[activity - 1]);
      first.unmount();
      const second = open();
      to(activity);
      expect(answers()).toEqual([]);
      if (activity === 2) fireEvent.change(screen.getByTestId('v05-pull'), { target: { value: '8' } });
      if (activity === 3) { spring(1100); spring(1600); }
      guess(activity);
      // The two sides of the still mark belong to the learner's own setting, so they need the action.
      expect(answers()).toEqual(shown[activity - 1]);
      second.unmount();
    }
  });
});

describe('pulling one mass', () => {
  it('asks for a pull first, then says where the swing went once it has had the time', () => {
    open();
    step('2. Pull one mass only');
    guess(2);
    expect(rig()).toEqual(['0.000', '0.000']);
    click('v05-play');
    expect(says()).toBe('Pull the left mass first.');
    fireEvent.change(screen.getByTestId('v05-pull'), { target: { value: '8' } });
    expect(rig()).toEqual(['8.000', '0.000']);
    type('0.2');
    expect(says()).toBe('');
    type('0.4');
    expect(says()).toBe('The swing passes to the other mass and back: after 0.314 s the first is still and the second swings the full 8 mm.');
    expect(root().getAttribute('data-explored')).toBe('true');
    click('v05-weak');
    expect(says()).toBe('');
    expect(screen.getByTestId('v05-rate-badge').textContent).toBe('Slowed 2 times');
    type('1');
    expect(says()).toBe('');
    type('3.2');
    expect(says()).toBe('With a weak middle spring the hand-over takes ten times as long, 3.14 s.');
  });
  it('steps the pull with the two buttons and undoes it', () => {
    open();
    step('2. Pull one mass only');
    fireEvent.change(screen.getByTestId('v05-pull'), { target: { value: '5' } });
    click('v05-pull-up');
    expect(screen.getByTestId('v05-pull-text').textContent).toBe('6 mm');
    click('v05-undo');
    expect(screen.getByTestId('v05-pull-text').textContent).toBe('5 mm');
  });
});

describe('tuning the absorber', () => {
  it('adds a point at each setting, says when the machine stands still and marks it', () => {
    open();
    step('3. Tune the absorber');
    guess(3);
    const dots = () => screen.getByTestId('v05-curve').querySelectorAll('[data-dot]').length;
    expect(dots()).toBe(1);
    expect(says()).toBe('');
    expect(rig()).toEqual(['15.000', '-25.000']);
    for (const k of [1100, 1200, 1300, 1400, 1500]) fireEvent.change(screen.getByTestId('v05-spring'), { target: { value: String(k) } });
    expect(dots()).toBe(6);
    expect(says()).toBe('The machine still swings 1.67 mm.');
    expect(screen.queryByTestId('v05-sides')).toBeNull();
    click('v05-spring-up');
    expect(says()).toBe('With the 1600 N/m spring the machine stands still, and the small mass swings 25.0 mm instead.');
    expect(rig()).toEqual(['0.000', '-25.000']);
    expect(screen.getByTestId('v05-curve').querySelectorAll('[data-line=x]')).toHaveLength(1);
    expect(root().getAttribute('data-explored')).toBe('false');
    click('v05-spring-up');
    expect(root().getAttribute('data-explored')).toBe('true');
    expect(screen.getByTestId('v05-sides').textContent).toContain('in step');
  });
});

describe('what the screen refuses and takes back', () => {
  it('names a time it cannot use and says what the drawing still shows', () => {
    open();
    const box = within(screen.getByTestId('v05-time')).getByRole('textbox');
    const stage = () => screen.getByTestId('v05-experiment').getAttribute('data-time');
    const type = (value: string) => fireEvent.change(box, { target: { value } });
    type('0.2');
    expect(box.getAttribute('aria-invalid')).toBeNull();
    const shown = stage();
    for (const bad of ['99', '-1', 'abc', '']) {
      type(bad);
      expect(box.getAttribute('aria-invalid')).toBe('true');
      expect(screen.getByTestId('v05-time').textContent).toMatch(new RegExp(`Type a time from 0 to [0-9.]+ s\\. The drawing still shows ${Number(shown).toFixed(3)} s\\.`));
      expect(stage()).toBe(shown);
    }
    type('0.2');
    expect(box.getAttribute('aria-invalid')).toBeNull();
    expect(screen.getByTestId('v05-time').textContent).not.toContain('Type a time');
  });
  it('holds the masses again when the middle spring is changed', () => {
    open();
    step('2. Pull one mass only');
    fireEvent.change(screen.getByTestId('v05-pull'), { target: { value: '8' } });
    type('0.4');
    expect(screen.getByTestId('v05-start').textContent).toContain('both have been let go');
    click('v05-weak');
    expect(screen.getByTestId('v05-start').textContent).toBe('Mass 1 is pulled 8 mm and mass 2 is held at rest.');
    expect(rig()).toEqual(['8.000', '0.000']);
  });
  it('names the tuned spring under More while the stage has another one', () => {
    open();
    step('3. Tune the absorber');
    guess(3);
    const summary = screen.getByText('More');
    (summary.parentElement as HTMLDetailsElement).open = true;
    fireEvent(summary.parentElement!, new Event('toggle'));
    const remarks = screen.getAllByTestId('v05-remark').map((p) => p.textContent!);
    expect(remarks.filter((s) => /new resonances|Started from rest/.test(s))).toEqual([
      expect.stringContaining('With the 1600 N/m spring the two new resonances'),
      expect.stringContaining('Started from rest with the 1600 N/m spring'),
    ]);
    expect(screen.getByTestId('v05-response').textContent + screen.getByTestId('v05-response').innerHTML).toContain('With the 1600 N/m spring the machine is still');
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
  });
  it('has a drawing for every figure the lesson and the problems name', () => {
    const named = [lesson.overview.figure, ...lesson.concepts.flatMap((c) => (c.figure ? [c.figure] : [])), ...solved.flatMap((p) => (p.figure ? [p.figure] : []))];
    for (const key of named) expect(figures[key], key).toBeTruthy();
    expect(solved.every((p) => p.figure)).toBe(true);
  });
  it('draws each problem with the figures it is about, and no answer on a practice drawing', () => {
    for (const p of solved) {
      const { container } = render(createElement(MemoryRouter, null, createElement('div', null, figures[p.figure!])));
      const labels = [...container.querySelectorAll('text')].map((t) => t.textContent!);
      // Every given figure on the drawing is in the problem's own words.
      for (const label of labels.filter((s) => /^\d/.test(s) && /kg|N/.test(s))) expect(p.prompt, `${p.id} ${label}`).toContain(label.replace(/\s*(kg·m²|N·m\/rad|kN\/m|N\/m|kg)$/, ''));
      if (p.kind === 'practice') expect(labels).not.toContain('node');
      cleanup();
    }
  });
});

describe('a worked example opens its own system in the lab', () => {
  const at = (path: string) => render(createElement(MemoryRouter, { initialEntries: [path] }, createElement(TryTwoDof)));
  const caseSays = () => screen.getByTestId('v05-case-says').textContent;
  const reach = (share: number) => { const slider = screen.getByTestId('v05-case-time') as HTMLInputElement; fireEvent.change(slider, { target: { value: String(share * Number(slider.max)) } }); };
  it('shows the chain of worked example 2 apart from the activities', () => {
    at('/lab/V05/experiment?case=P002');
    expect(screen.queryByTestId('v05-experiment')).toBeNull();
    expect(screen.getByTestId('v05-case-rig').textContent).toContain('1.5 kg');
    expect(screen.getByTestId('v05-case-rig').getAttribute('data-x1')).toBe('6.000');
    expect(caseSays()).toBe('');
    reach(0.5);
    expect(caseSays()).toBe('0.05 s after release mass 1 is 0.58 mm left and mass 2 is 3.83 mm right.');
    fireEvent.click(screen.getByTestId('v05-case-back'));
    expect(screen.getByTestId('v05-experiment')).toBeTruthy();
  });
  it('shows the absorber of worked example 4 holding the machine still', () => {
    at('/lab/V05/experiment?case=P004');
    reach(1);
    expect(caseSays()).toBe('The machine stands still, and the small mass swings 4.00 mm instead.');
    expect(screen.getByTestId('v05-case-rig').textContent).toContain('12.5 kg');
  });
  it('links those two worked examples only', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    for (const id of ['P002', 'P004']) expect(screen.getByTestId(`v05-open-${id}`).getAttribute('href')).toBe(`/lab/V05/experiment?case=${id}`);
    for (const id of ['P001', 'P003', 'P005']) expect(screen.queryByTestId(`v05-open-${id}`)).toBeNull();
  });
  it('gives two hints to every practice problem and question, one at a time', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'assessment' })));
    expect(screen.getAllByTestId('v05-hint')).toHaveLength(16);
    expect(screen.queryByTestId('gear-hint-button')).toBeNull();
  });
});

describe('dragging the left mass and the explored marks', () => {
  const tabs = () => within(screen.getByRole('navigation', { name: 'Activities' })).getAllByRole('button').map((b) => b.querySelector('.v05-explored') !== null);
  const second = () => fireEvent.click(screen.getByRole('button', { name: /^2\. Pull one mass only/ }));
  const pull = () => screen.getByTestId('v05-pull-text').textContent;
  // The stage is 320 units wide and measured as such here; a millimetre is 1.2 units and mass 1 rests at 104.
  const drag = (...to: number[]) => {
    const area = screen.getByTestId('v05-drag');
    fireEvent.pointerDown(area, { pointerId: 1, clientX: 104 });
    for (const mm of to) fireEvent.pointerMove(screen.getByTestId('v05-drag'), { pointerId: 1, clientX: 104 + 1.2 * mm });
    fireEvent.pointerUp(screen.getByTestId('v05-drag'), { pointerId: 1 });
  };
  it('pulls in whole millimetres from 1 to 10, one drag being one change to undo', () => {
    render(createElement(MemoryRouter, null, createElement(TryTwoDof)));
    expect(screen.queryByTestId('v05-drag')).toBeNull();
    second();
    drag(3, 4, 7);
    expect(pull()).toBe('7 mm');
    fireEvent.click(screen.getByText('More'));
    fireEvent.click(screen.getByTestId('v05-undo'));
    expect(pull()).toBe('not pulled');
    drag(40);
    expect(pull()).toBe('10 mm');
    fireEvent.click(screen.getByTestId('v05-release'));
    expect(screen.queryByTestId('v05-drag')).toBeNull();
  });
  it('marks an activity once its action is done', () => {
    render(createElement(MemoryRouter, null, createElement(TryTwoDof)));
    expect(tabs()).toEqual([false, false, false]);
    fireEvent.click(screen.getByRole('button', { name: /^3\. Tune/ }));
    for (let i = 0; i < 12; i++) fireEvent.click(screen.getByTestId('v05-spring-up'));
    expect(tabs()).toEqual([false, false, true]);
    second();
    expect(tabs()).toEqual([false, false, true]);
  });
});

describe('a drag over a drawing with a border', () => {
  it('is read from inside the border, where the picture is', () => {
    render(createElement(MemoryRouter, null, createElement(TryTwoDof)));
    fireEvent.click(screen.getByRole('button', { name: /^2\. Pull one mass only/ }));
    const area = screen.getByTestId('v05-drag'), svg = area.closest('svg') as SVGSVGElement;
    svg.style.borderLeftWidth = svg.style.borderRightWidth = '40px';
    svg.getBoundingClientRect = () => ({ left: 0, width: 400 }) as DOMRect; // 320 units of drawing inside two borders of 40 px
    fireEvent.pointerDown(area, { pointerId: 1, clientX: 40 + 104 });
    fireEvent.pointerMove(screen.getByTestId('v05-drag'), { pointerId: 1, clientX: 40 + 104 + 1.2 * 10 });
    expect(screen.getByTestId('v05-pull-text').textContent).toBe('10 mm');
  });
});
