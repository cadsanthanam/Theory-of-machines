// @vitest-environment jsdom
// The cam drawing, the three activities and each section drawing itself.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import Lab from '../Lab';
import { CamStage, frame } from '../Rig';
import { TryDesign } from '../TryDesign';
import { accelerationPieces, CHAPTER, fittedCircle, pointAt, START } from '../view';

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
