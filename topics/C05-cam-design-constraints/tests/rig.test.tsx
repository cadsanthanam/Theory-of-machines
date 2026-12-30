// @vitest-environment jsdom
// The cam drawing, the three activities and each section drawing itself.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import Lab from '../Lab';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import { items as itemList, LAB_CASES } from '../content';
import { finishSearches } from '../Searching';
import { CamStage, frame } from '../Rig';
import { TryDesign } from '../TryDesign';
import { accelerationPieces, CHAPTER, fittedCircle, pointAt, START } from '../view';
const items = itemList();

afterEach(cleanup);

describe('the drawing agrees with the model', () => {
  it('fits the circle of the tightest bend on the side of the cam centre', () => {
    const bend = fittedCircle(START)!;
    expect(Math.hypot(...bend.centre)).toBeLessThan(Math.hypot(...bend.at));
  });
  it('breaks the acceleration line at a step', () => {
    expect(accelerationPieces(CHAPTER).filter((p) => p === null).length).toBeGreaterThan(0);
  });
  it('keeps the whole cam and the follower inside the frame', () => {
    for (const s of [START, { ...START, returnDeg: 30 }, { ...START, tip: 'flat-face' as const }]) for (const theta of [0, 120, 200, 300]) {
      const box = frame(s), t = pointAt(s, theta).tracePoint;
      expect(1000 * t[1]).toBeLessThan(box.y0 + box.h);
      const { container } = render(<svg><CamStage s={s} thetaDeg={theta} u={box.w / 320} show={{ pitch: true, follower: true }} /></svg>);
      for (const path of container.querySelectorAll('path')) for (const [, x, y] of path.getAttribute('d')!.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)) {
        expect(Math.abs(Number(x))).toBeLessThanOrEqual(-box.x0 + 1e-6);
        expect(-Number(y)).toBeGreaterThanOrEqual(box.y0 - 1e-6);
      }
      cleanup();
    }
  });
});

const open = () => render(createElement(MemoryRouter, null, createElement(TryDesign)));
const says = () => screen.getByTestId('c05-says').textContent;
const verdict = () => screen.getByTestId('c05-verdict').textContent;
const pick = (group: string | RegExp, option: string) => fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('radio', { name: option }));
const value = () => screen.getByTestId('c05-value').textContent;
const slide = (v: number) => fireEvent.change(screen.getByTestId('c05-slider'), { target: { value: String(v) } });
const more = () => { const d = document.querySelector('details.vel-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };

describe('bringing the angle under the line', () => {
  it('starts over the line and says nothing until it is under', () => {
    open();
    expect(says()).toBe('');
    expect(verdict()).toContain('over the 30');
    slide(31);
    expect(says()).toBe('');
    slide(34);
    expect(says()).toBe('A base circle of 32.9 mm brings the return to 30°; the cam is 2.9 mm larger in radius.');
  });
  it('finds the least for each of the four changes', () => {
    open();
    const find = () => fireEvent.click(screen.getByTestId('c05-find'));
    find();
    expect(says()).toBe('A base circle of 32.9 mm brings the return to 30°; the cam is 2.9 mm larger in radius.');
    expect(value()).toBe('33 mm');
    expect(screen.getByTestId('c05-search').textContent).toContain('33 mm');
    pick('Which change?', 'Follower line');
    expect(says()).toBe('');
    find();
    expect(says()).toBe('1.70 mm to the left brings the return to 30°, and the rise goes up to 18.9°.');
    expect(value()).toBe('2 mm to the left');
    pick('Which change?', 'Return angle');
    find();
    expect(says()).toBe('A return over 63.6° gives 30°, leaving 116.4° of dwell.');
    expect(value()).toBe('64°');
    pick('Which change?', 'Roller');
    find();
    expect(says()).toContain('A roller of 12.9 mm brings the return to 30°');
    expect(value()).toBe('13 mm');
  });
  it('lists what each value does under More', () => {
    open();
    more();
    expect(screen.getByTestId('c05-sweep').querySelectorAll('tbody tr').length).toBeGreaterThan(3);
    expect(screen.getByTestId('c05-return-laws').textContent).toContain('3-4-5 polynomial');
    expect(screen.getByTestId('c05-sweep').textContent).not.toMatch(/NaN|undefined/);
  });
});

describe('the cam that cannot be made', () => {
  it('names the return angle at which the tip becomes a point, and marks what cannot be cut', () => {
    open();
    fireEvent.click(screen.getByTestId('c05-next'));
    expect(says()).toBe('');
    slide(30);
    expect(says()).toBe('At a return of 32.9° the cam’s tip becomes a point; any shorter and the cam is undercut.');
    expect(document.querySelector('[data-back]')).not.toBeNull();
    expect(document.querySelector('[data-label=note]')!.textContent).toBe('ringed: cannot be cut');
    expect(document.querySelector('[data-turnback]')).not.toBeNull();
    slide(60);
    expect(document.querySelector('[data-back]')).toBeNull();
    pick('The follower’s end', 'Flat face');
    expect(says()).toBe('With a flat face this 60° return already fails; the base circle must be larger than 70 mm.');
  });
  it('asks no yes-or-no question it never answers', () => {
    open();
    fireEvent.click(screen.getByTestId('c05-next'));
    expect(screen.queryByRole('group', { name: /^My guess/ })).toBeNull();
  });
  it('gives both least base circles for a 30 degree return', () => {
    open();
    fireEvent.click(screen.getByTestId('c05-next'));
    more();
    fireEvent.click(screen.getByTestId('c05-least'));
    expect(screen.getByTestId('c05-least-says').textContent).toMatch(/at least [\d.]+ mm\. To keep the angle at 30° it must be at least [\d.]+ mm\./);
  });
});

describe('what a smoother law costs', () => {
  it('compares a law with simple harmonic on the same rise', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: '3. What a smoother law costs' }));
    expect(says()).toBe('');
    pick('Law of the rise', 'Cycloidal');
    expect(says()).toBe('Cycloidal removes the step in acceleration, with a peak of 12.6 m/s² against 9.87 m/s², and the pressure angle on the rise becomes 21.2° against 17.0°.');
    expect(screen.getByTestId('c05-acceleration').textContent).toContain('Acceleration on the rise, every 10 degrees');
    more();
    expect(screen.getByTestId('c05-laws').querySelectorAll('tbody tr')).toHaveLength(4);
    // Uniform acceleration has no finite jerk at its joins, so the table does not print 0 for it.
    const row = [...screen.getByTestId('c05-laws').querySelectorAll('tbody tr')].find((r) => r.textContent!.startsWith('Uniform acceleration'))!;
    expect(row.textContent).toContain('not finite at the joins');
  });
});

describe('changing the cam', () => {
  it('keeps the previous cam when a value is refused', () => {
    open();
    more();
    const field = screen.getByTestId('c05-field-base');
    fireEvent.change(field, { target: { value: '5' } });
    fireEvent.blur(field);
    expect(screen.getByTestId('c05-error').textContent).toContain('The drawing shows the previous cam.');
    expect(screen.getByTestId('c05-cam').getAttribute('aria-label')).toContain('base circle of 30 mm');
    fireEvent.change(field, { target: { value: '40' } });
    fireEvent.blur(field);
    expect(screen.queryByTestId('c05-error')).toBeNull();
    expect(screen.getByTestId('c05-cam').getAttribute('aria-label')).toContain('base circle of 40 mm');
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
  const at = (query: string) => render(createElement(MemoryRouter, { initialEntries: ['/lab/C05/experiment' + query] }, createElement(Lab, { section: 'experiment' })));
  it('opens every case the problems name, with all that is under More', () => {
    for (const id of LAB_CASES) {
      at('?case=' + id);
      expect(screen.getByTestId('c05-case').textContent, id).toMatch(/The cam of (Worked example|Practice|Question) \d/);
      expect(screen.queryByRole('navigation', { name: 'Activities' }), id).toBeNull();
      more();
      expect(screen.getByTestId('c05-values'), id).toBeTruthy();
      expect(screen.getByTestId('c05-next').getAttribute('href'), id).toBe(id.startsWith('P1') ? '/lab/C05/assessment' : '/lab/C05/solve');
      cleanup();
    }
  // A longer limit: one full render of the Experiment for every case, under 2 s alone, but several times that when all the topics’ tests run at once.
  }, 30_000);
  it('finds the least on a problem’s cam that lies outside the slider’s usual range', () => {
    at('?case=P105');
    expect(value()).toBe('12 mm');
    fireEvent.click(screen.getByTestId('c05-find'));
    expect(value()).toBe('13 mm');
  });
  it('starts again from the problem’s cam on Reset this', () => {
    at('?case=P003');
    const heading = () => screen.getByTestId('c05-case').textContent!;
    expect(heading()).toMatch(/^The cam of /);
    slide(40);
    // The cam is no longer the card's, so it is no longer called by the card's name.
    expect(heading()).toContain('You have changed this cam');
    expect(heading()).not.toContain('The cam of');
    fireEvent.click(screen.getByTestId('c05-reset'));
    expect(value()).toBe('28 mm');
    expect(heading()).toMatch(/^The cam of /);
  });
  it('offers no roller and no search for a cam given with a flat face', () => {
    at('?case=P010');
    expect(screen.queryByRole('group', { name: 'The follower’s end' })).toBeNull();
    expect(screen.queryByTestId('c05-find')).toBeNull();
    expect(verdict()).toContain('42');
  });
  it('says when the address names no case it knows', () => {
    at('?case=P004');
    expect(screen.getByTestId('c05-bad-case').textContent).toBe('This case cannot be opened. The preset is shown instead.');
    expect(screen.getByRole('navigation', { name: 'Activities' })).toBeTruthy();
  });
});

describe('the way from a problem into the lab', () => {
  // The pages as they are once their searches are in; searching.test.tsx has them while they wait.
  const page = (section: 'solve' | 'assessment') => { finishSearches(); resetGearProblems(); render(createElement(MemoryRouter, null, createElement(Lab, { section }))); };
  const card = (id: string) => screen.getByTestId('gear-C05-' + id);
  const link = (id: string) => within(card(id)).queryByTestId('c05-open-' + id);
  const fill = (id: string, value: (i: number) => string) => {
    const inside = within(card(id));
    inside.queryAllByRole('textbox').forEach((box, i) => fireEvent.change(box, { target: { value: value(i) } }));
    inside.queryAllByRole('group').forEach((g) => { const radios = within(g).queryAllByRole('radio'); if (radios[0]) fireEvent.click(radios[0]); });
    fireEvent.click(inside.getByTestId('gear-check'));
  };
  it('is there at once on a worked example, and not where a problem gives no cam of this lab', () => {
    page('solve');
    expect(link('P001')!.getAttribute('href')).toBe('/lab/C05/experiment?case=P001');
    for (const id of ['P004', 'P007']) expect(within(card(id)).queryByRole('link'), id).toBeNull();
  });
  it('appears on a practice problem only once the solution is open', async () => {
    page('solve');
    expect(link('P003')).toBeNull();
    fill('P003', () => '1');
    expect(link('P003')).toBeNull();
    fireEvent.click(within(card('P003')).getByTestId('gear-solution-button'));
    await waitFor(() => expect(link('P003')).not.toBeNull());
  });
  it('appears on a question only after a right answer', async () => {
    page('assessment');
    const fields = items.find((p) => p.id === 'C05-P105')!.fields;
    expect(fields.every((f) => f.kind !== 'choice')).toBe(true);
    fill('P105', () => '1');
    expect(link('P105')).toBeNull();
    const numbers = fields.flatMap((f) => (f.kind === 'choice' ? [] : [f.expected.toFixed(f.decimals)]));
    fill('P105', (i) => numbers[i]!);
    await waitFor(() => expect(link('P105')).not.toBeNull());
  });
});

describe('what the activities add', () => {
  const tab = (n: number) => fireEvent.click(screen.getByRole('button', { name: new RegExp('^' + n + '\\.') }));
  it('names the parts of the turn under the plot and marks where the cursor is', () => {
    open();
    const current = () => within(screen.getByTestId('c05-segments')).getByText(/°/, { selector: '[aria-current=true]' }).textContent;
    expect(current()).toBe('Rise 0° to 120°');
    fireEvent.change(screen.getByLabelText(/^Cam angle:/), { target: { value: '200' } });
    expect(current()).toBe('Return 180° to 240°');
  });
  it('marks activity 1 as explored once the angle is under the line, and keeps the mark', () => {
    open();
    expect(screen.queryByTestId('c05-explored-change')).toBeNull();
    slide(34);
    expect(screen.getByTestId('c05-explored-change')).toBeTruthy();
    tab(2);
    expect(screen.getByTestId('c05-explored-change')).toBeTruthy();
  });
  it('marks activity 2 after the pointed return is passed and the flat face shown', () => {
    open();
    tab(2);
    slide(32);
    expect(screen.queryByTestId('c05-explored-undercut')).toBeNull();
    pick('The follower’s end', 'Flat face');
    expect(screen.getByTestId('c05-explored-undercut')).toBeTruthy();
  });
  it('marks activity 3 after three laws are chosen, and draws the jerk under More', () => {
    open();
    tab(3);
    more();
    expect(screen.getByTestId('c05-jerk').querySelectorAll('[data-series]')).toHaveLength(1);
    pick('Law of the rise', 'Cycloidal');
    pick('Law of the rise', 'Uniform acceleration');
    expect(screen.queryByTestId('c05-explored-laws')).toBeNull();
    pick('Law of the rise', '3-4-5 polynomial');
    expect(screen.getByTestId('c05-explored-laws')).toBeTruthy();
  });
  // Rise 150°, wait 130° and return 60° leave 20° at the bottom, so a longer return than 80° is a cam the motion model refuses.
  const typeTightCam = () => {
    for (const [name, v] of [['Rise angle', '150'], ['Wait at the top', '130'], ['Return angle', '60']] as const)
      fireEvent.change(screen.getByRole('textbox', { name: new RegExp('^' + name) }), { target: { value: v } });
    fireEvent.click(screen.getByRole('button', { name: 'Use these values' }));
  };
  const refused = () => screen.getByTestId('c05-refused').textContent!;
  it('keeps the cam on the page when a step or the slider asks for one the model refuses', () => {
    open();
    typeTightCam();
    pick('Which change?', 'Return angle');
    more();
    const before = value();
    expect(before).toBe('60°');
    slide(90);
    expect(value()).toBe(before);
    expect(refused()).toContain('The drawing shows the previous cam');
    slide(70);
    expect(value()).toBe('70°');
    expect(screen.queryByTestId('c05-refused')).toBeNull();
    // The table's first row, 90°, is longer than what is left: the step passes over it to 60°, and back from there stays.
    fireEvent.click(screen.getByTestId('c05-row-next'));
    expect(value()).toBe('60°');
    expect(screen.getByTestId('c05-row').textContent).toContain('row 2 of 6');
    fireEvent.click(screen.getByTestId('c05-row-back'));
    expect(value()).toBe('60°');
  });
  it('keeps the cam on the page when the return slider of activity 2 asks for one the model refuses', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: /^2\./ }));
    typeTightCam();
    slide(100);
    expect(screen.getByTestId('c05-value').textContent).toBe('60°');
    expect(refused()).toContain('The drawing shows the previous cam');
  });
  it('steps the cam through the rows of the table under More', () => {
    open();
    more();
    fireEvent.click(screen.getByTestId('c05-row-next'));
    expect(value()).toBe('20 mm');
    expect(screen.getByTestId('c05-row').textContent).toBe('On the cam now: 20 mm, row 1 of 5.');
    fireEvent.click(screen.getByTestId('c05-row-next'));
    fireEvent.click(screen.getByTestId('c05-row-next'));
    expect(value()).toBe('40 mm');
    fireEvent.click(screen.getByTestId('c05-row-back'));
    expect(value()).toBe('30 mm');
    slide(33);
    expect(screen.getByTestId('c05-row').textContent).toBe('');
  });
  it('lists the values in use and what the search tries', () => {
    open();
    more();
    expect(screen.getByTestId('c05-values').textContent).toContain('“Find the least” tries');
  });
  it('marks the return’s largest angle in the Overview figure', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'intro' })));
    expect(document.body.textContent).toContain('return’s largest 31.5°');
  });
});
