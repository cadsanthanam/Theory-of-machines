// @vitest-environment jsdom
// The labels of the cam drawing on a phone and on a wide stage, the steps of the three activities, and each section drawing itself.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import Lab from '../Lab';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import { items } from '../content';
import { CamStage, layout } from '../Rig';
import type { CamStageProps } from '../Rig';
import { TryCam } from '../TryCam';
import { START } from '../view';

afterEach(cleanup);
interface Label { name: string; x0: number; x1: number; y0: number; y1: number }
/** Text boxes in screen pixels for a drawing `px` pixels wide. A letter of the 13 px label is at most 7.5 px wide on average. */
function boxes(px: number, props: Omit<CamStageProps, 'u'>): { labels: Label[]; box: ReturnType<typeof layout>; u: number } {
  const box = layout(props.s), u = (box.right - box.left) / px, { container } = render(<svg><CamStage {...props} u={u} /></svg>);
  const labels = [...container.querySelectorAll('text')].map((t): Label => {
    const size = Number(t.getAttribute('font-size') ?? t.parentElement!.getAttribute('font-size')) / u, w = (t.textContent!.length * 7.5 * size) / 13;
    const x = (Number(t.getAttribute('x')) - box.left) / u, y = (Number(t.getAttribute('y')) + box.top) / u + 20;
    const anchor = t.getAttribute('text-anchor'), left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    return { name: t.textContent!, x0: left, x1: left + w, y0: y - 0.75 * size, y1: y + 0.22 * size };
  });
  cleanup();
  return { labels, box, u };
}
const CASES: Omit<CamStageProps, 'u'>[] = [
  { s: START, thetaDeg: 0, curves: true, centreNames: true }, { s: START, thetaDeg: 180, curves: true }, { s: START, thetaDeg: 90, letters: true },
  { s: { ...START, tip: 'knife', lineMm: 10 }, thetaDeg: 30, curves: true }, { s: { ...START, tip: 'flat', lineMm: -20 }, thetaDeg: 270 },
  { s: { tip: 'roller', discMm: 80, offCentreMm: 30, lineMm: 20, rollerMm: 20 }, thetaDeg: 45, curves: true },
];

describe('labels of the cam drawing', () => {
  for (const px of [270, 296, 420]) it(`stay inside the drawing and apart at ${px} px`, () => {
    for (const c of CASES) {
      const { labels, box, u } = boxes(px, c), height = (box.top - box.bottom) / u + 60;
      expect(labels.length).toBeGreaterThan(0);
      for (const b of labels) { expect(b.x0, b.name).toBeGreaterThanOrEqual(0); expect(b.x1, b.name).toBeLessThanOrEqual(px); expect(b.y0, b.name).toBeGreaterThanOrEqual(0); expect(b.y1, b.name).toBeLessThanOrEqual(height); }
      labels.forEach((a, i) => labels.slice(i + 1).forEach((b) => expect(a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1, `${a.name} on ${b.name} at ${c.thetaDeg}°`).toBe(false)));
    }
  });
});

const open = () => render(createElement(MemoryRouter, null, createElement(TryCam)));
const says = () => screen.getByTestId('c01-says').textContent;
const theta = () => Number(screen.getByTestId('c01-experiment').getAttribute('data-theta'));
const exact = (deg: number) => fireEvent.change(screen.getByTestId('c01-exact'), { target: { value: String(deg) } });
const more = () => { const d = document.querySelector('details.vel-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };
const pick = (group: string, option: string) => fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('radio', { name: option }));
const step = (name: string, times: number) => { for (let i = 0; i < times; i++) fireEvent.click(screen.getByRole('button', { name })); };

describe('the three activities', () => {
  it('starts paused at 0° with a roller in line and no circles drawn', () => {
    open();
    expect(theta()).toBe(0);
    expect(screen.getByTestId('c01-cam').querySelector('[data-curve=pitch]')).toBeNull();
    expect(screen.getByTestId('c01-play').textContent).toContain('Play');
    expect(says()).toBe('');
  });
  it('speaks only after a full turn and the button', () => {
    open();
    fireEvent.click(screen.getByTestId('c01-show'));
    expect(screen.getByTestId('c01-cam').querySelectorAll('[data-curve]')).toHaveLength(4);
    expect(says()).toBe('');
    more();
    step('Forward 30°', 12);
    expect(says()).toBe('The roller’s centre stays on a circle 10 mm larger in radius than the disc, with the same centre: 50 mm.');
  });
  it('stops a step on the highest position and says so', () => {
    open();
    const slider = screen.getByLabelText(/^Cam angle:/);
    exact(179);
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(theta()).toBe(180);
    expect(screen.getByTestId('c01-event').textContent).toBe('The follower is at its highest point, 20.00 mm above its lowest.');
  });
  it('compares the followers at a quarter turn', () => {
    open();
    fireEvent.click(screen.getByTestId('c01-next'));
    expect(screen.getByTestId('c01-instruction').textContent).toBe('Choose a follower and turn the cam a quarter turn.');
    more();
    step('Forward 30°', 3);
    expect(says()).toBe('Same cam, same 20 mm lift, but at a quarter turn the flat face is up 10.00 mm and the knife edge only 8.73 mm.');
    pick('Follower', 'Flat face');
    expect(screen.getByTestId('c01-cam').querySelector('[data-face]')).not.toBeNull();
    expect(screen.getByTestId('c01-diagram').querySelectorAll('[data-series]')).toHaveLength(3);
  });
  // What answers a guess: absent on entry, shown after a guess, shown after the activity's action without one.
  const curvePoints = () => [...screen.getByTestId('c01-diagram').querySelectorAll('[data-series] path')].map((p) => (p.getAttribute('d') ?? '').split('L').length);
  const swap = () => { open(); fireEvent.click(screen.getByTestId('c01-next')); more(); };
  const line = () => { open(); fireEvent.click(screen.getByRole('button', { name: '3. Move the follower off centre' })); pick('Follower’s line', '10 mm right'); more(); };
  const nothingToCompare = (turnedTo = 0) => {
    expect(screen.queryByTestId('c01-table')).toBeNull();
    expect(screen.getByTestId('c01-held').textContent).toContain('appears after your guess');
    expect(screen.getByTestId('c01-diagram').querySelectorAll('[data-series]')).toHaveLength(1);
    expect(curvePoints()[0]).toBeLessThanOrEqual(turnedTo + 2);
    expect(says()).toBe('');
  };
  const compared = () => {
    expect(screen.getByTestId('c01-table').querySelectorAll('thead th')).toHaveLength(5);
    expect(screen.getByTestId('c01-diagram').querySelectorAll('[data-series]')).toHaveLength(3);
    expect(curvePoints()[0]).toBeGreaterThan(300);
    expect(screen.queryByTestId('c01-held')).toBeNull();
    expect(screen.queryByTestId('c01-partial')).toBeNull();
  };
  it('holds back the comparison of the followers on entry, also when another follower is picked', () => {
    swap();
    nothingToCompare();
    pick('Follower', 'Flat face');
    nothingToCompare();
    step('Forward 30°', 2);
    nothingToCompare(60);
  });
  it('shows the comparison after a guess', () => {
    swap();
    pick('My guess: Which follower will be highest at a quarter turn?', 'Roller');
    compared();
  });
  it('shows the comparison after a quarter turn without a guess', () => {
    swap();
    step('Forward 30°', 3);
    compared();
  });
  const flatHeld = () => {
    expect(screen.getByTestId('c01-table').textContent).not.toContain('Flat face');
    pick('Follower', 'Flat face');
    expect(screen.queryByTestId('c01-extremes')).toBeNull();
    expect(curvePoints()[0]).toBeLessThan(5);
  };
  const flatShown = () => {
    expect(screen.getByTestId('c01-table').textContent).toContain('Flat face');
    pick('Follower', 'Flat face');
    expect(screen.getByTestId('c01-extremes').textContent).toContain('The flat face is lowest');
    expect(curvePoints()[0]).toBeGreaterThan(300);
  };
  it('holds back the flat face’s values when the line is first moved', () => {
    line();
    flatHeld();
    exact(180);
    expect(screen.queryByTestId('c01-event')).toBeNull();
  });
  it('shows the flat face’s values after a guess', () => {
    line();
    pick('My guess: Will the flat face’s lift change?', 'No, it stays the same');
    flatShown();
  });
  it('shows the flat face’s values after one turn without a guess', () => {
    line();
    step('Forward 30°', 14);
    flatShown();
  });
  it('moves the line and speaks after one turn', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: '3. Move the follower off centre' }));
    pick('Follower’s line', '10 mm right');
    more();
    step('Forward 30°', 14); // two steps stop short, on the highest and lowest positions
    expect(says()).toBe('The knife edge now lifts 20.71 mm and takes 188° to rise.');
    fireEvent.click(screen.getByTestId('c01-reset'));
    expect(says()).toBe('');
  });
  it('keeps the previous cam when a typed size is refused', () => {
    open();
    more();
    const disc = screen.getByTestId('c01-size-disc');
    fireEvent.change(disc, { target: { value: '500' } });
    fireEvent.blur(disc);
    expect(screen.getByTestId('c01-sizes-error').textContent).toContain('The drawing shows the previous cam.');
    fireEvent.change(disc, { target: { value: '60' } });
    fireEvent.blur(disc);
    expect(screen.queryByTestId('c01-sizes-error')).toBeNull();
    expect(screen.getByTestId('c01-circles').textContent).toContain('50.00 mm');
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
  });
});

describe('the cam of a written problem in the Experiment', () => {
  const at = (query: string) => render(createElement(MemoryRouter, { initialEntries: ['/lab/C01/experiment' + query] }, createElement(Lab, { section: 'experiment' })));
  it('opens the case the address names, with its three followers and no activity or guess', () => {
    at('?case=P004');
    expect(screen.getByTestId('c01-case').textContent).toContain('The cam of Practice 3.');
    expect(screen.queryByRole('navigation', { name: 'Activities' })).toBeNull();
    expect(screen.queryByRole('group', { name: /^My guess/ })).toBeNull();
    expect(screen.getByTestId('c01-diagram').querySelectorAll('[data-series]')).toHaveLength(3);
    expect(screen.getByTestId('c01-diagram').querySelectorAll('[data-faint]')).toHaveLength(2);
    expect(screen.getByTestId('c01-says').textContent).toContain('The knife edge lifts 25.24 mm: it takes 189.2° to rise and 170.8° to return.');
    expect(screen.getByTestId('c01-cam').querySelector('[data-line-offset="15"]')).not.toBeNull();
    expect(screen.getByTestId('c01-next').getAttribute('href')).toBe('/lab/C01/solve');
  });
  it('starts the offset worked example on its knife edge and a question links back to the questions', () => {
    at('?case=P005');
    expect(screen.getByTestId('c01-says').textContent).toContain('The knife edge is lowest, 28.28 mm');
    cleanup();
    at('?case=P106');
    expect(screen.getByTestId('c01-case').textContent).toContain('Question 6');
    expect(screen.getByTestId('c01-next').getAttribute('href')).toBe('/lab/C01/assessment');
  });
  it('says when the address names no case it knows, and shows the activities', () => {
    at('?case=P999');
    expect(screen.getByTestId('c01-bad-case').textContent).toBe('This case cannot be opened. The preset is shown instead.');
    expect(screen.getByRole('navigation', { name: 'Activities' })).toBeTruthy();
  });
});

describe('the way from a problem into the lab', () => {
  const page = (section: 'solve' | 'assessment') => { resetGearProblems(); render(createElement(MemoryRouter, null, createElement(Lab, { section }))); };
  const card = (id: string) => screen.getByTestId('gear-C01-' + id);
  const fill = (id: string, value: (i: number) => string) => {
    const inside = within(card(id));
    inside.getAllByRole('textbox').forEach((box, i) => fireEvent.change(box, { target: { value: value(i) } }));
    fireEvent.click(inside.getByTestId('gear-check'));
  };
  const link = (id: string) => within(card(id)).queryByTestId('c01-open-' + id);
  it('is there at once on a worked example and not at all on a problem without a cam', () => {
    page('solve');
    expect(link('P001')!.getAttribute('href')).toBe('/lab/C01/experiment?case=P001');
    expect(link('P005')).not.toBeNull();
    expect(screen.queryByTestId('c01-open-P002')).toBeNull();
  });
  it('appears on a practice problem only once the solution is open', async () => {
    page('solve');
    expect(link('P004')).toBeNull();
    fill('P004', () => '1');
    expect(link('P004')).toBeNull();
    fireEvent.click(within(card('P004')).getByTestId('gear-solution-button'));
    await waitFor(() => expect(link('P004')).not.toBeNull());
  });
  it('appears on a question only after a right answer', async () => {
    page('assessment');
    const fields = items.find((p) => p.id === 'C01-P106')!.fields;
    expect(link('P106')).toBeNull();
    fill('P106', () => '1');
    expect(link('P106')).toBeNull();
    fill('P106', (i) => { const f = fields[i]!; if (f.kind === 'choice') throw new Error('C01 test'); return f.expected.toFixed(f.decimals); });
    await waitFor(() => expect(link('P106')).not.toBeNull());
  });
});

describe('what the activities add', () => {
  it('marks an activity as explored once its action is done, and keeps the mark after Reset this', () => {
    open();
    expect(screen.queryByTestId('c01-explored-circles')).toBeNull();
    fireEvent.click(screen.getByTestId('c01-show'));
    more();
    step('Forward 30°', 14);
    expect(screen.getByTestId('c01-explored-circles').textContent).toContain('explored');
    fireEvent.click(screen.getByTestId('c01-reset'));
    expect(screen.getByTestId('c01-explored-circles')).toBeTruthy();
    expect(screen.queryByTestId('c01-explored-swap')).toBeNull();
  });
  it('shades the rise and the return and dots the two ends', () => {
    open();
    const diagram = screen.getByTestId('c01-diagram');
    expect([...diagram.querySelectorAll('.plot-legend li')].map((li) => li.textContent)).toEqual(['rise', 'return']);
    expect(diagram.querySelectorAll('[data-dot]')).toHaveLength(2);
  });
  it('gives the largest gap of activity 2 only after a guess or the quarter turn', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: '2. Swap the follower' }));
    more();
    expect(screen.queryByTestId('c01-tip-gap')).toBeNull();
    pick('My guess: Which follower will be highest at a quarter turn?', 'Flat face');
    expect(screen.getByTestId('c01-tip-gap').textContent).toContain('1.27 mm');
  });
  it('tables both sides in activity 3, the flat face only once its guess is answered', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: '3. Move the follower off centre' }));
    pick('Follower’s line', '10 mm right');
    more();
    expect(screen.getByTestId('c01-sides').querySelectorAll('tbody tr')).toHaveLength(4);
    pick('My guess: Will the flat face’s lift change?', 'No, it stays the same');
    expect(screen.getByTestId('c01-sides').querySelectorAll('tbody tr')).toHaveLength(6);
  });
  it('keeps the flat face’s rows back on entry to activity 3 and after returning to in line without a guess', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: '3. Move the follower off centre' }));
    more();
    const rows = () => [...screen.getByTestId('c01-sides').querySelectorAll('tbody tr')].map((r) => r.textContent!);
    const held = () => { expect(rows()).toHaveLength(4); expect(rows().join()).not.toContain('Flat face'); expect(screen.getByTestId('c01-sides-held').textContent).toContain('after your guess'); };
    held();
    pick('Follower’s line', '10 mm right');
    expect(rows()).toHaveLength(4);
    pick('Follower’s line', 'in line');
    held();
    pick('My guess: Will the flat face’s lift change?', 'No, it stays the same');
    expect(rows()).toHaveLength(6);
    expect(screen.queryByTestId('c01-sides-held')).toBeNull();
  });
});
