// @vitest-environment jsdom
// The labels of the follower drawing on narrow and wide stages, the steps of the three activities, and each section drawing itself.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import Lab from '../Lab';
import { FollowerStage, STAGE_H, STAGE_W } from '../Rig';
import { TryMotion } from '../TryMotion';
import { START } from '../view';

afterEach(cleanup);
describe('labels of the follower drawing', () => {
  for (const px of [220, 260, 296]) it(`stay inside the drawing and apart at ${px} px`, () => {
    const u = STAGE_W / px;
    for (const [s, theta] of [[START, 0], [START, 120], [{ ...START, liftMm: 50 }, 359], [{ ...START, liftMm: 5 }, 200]] as const) {
      const { container } = render(<svg><FollowerStage s={s} thetaDeg={theta} u={u} /></svg>);
      const labels = [...container.querySelectorAll('text')].map((t) => {
        const size = Number(t.getAttribute('font-size')) / u, w = (t.textContent!.length * 7 * size) / 13, x = Number(t.getAttribute('x')) / u, y = Number(t.getAttribute('y')) / u;
        const anchor = t.getAttribute('text-anchor'), left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
        return { name: t.textContent!, x0: left, x1: left + w, y0: y - 0.75 * size, y1: y + 0.22 * size };
      });
      cleanup();
      for (const b of labels) { expect(b.x0, b.name).toBeGreaterThanOrEqual(0); expect(b.x1, b.name).toBeLessThanOrEqual(px); expect(b.y1, b.name).toBeLessThanOrEqual((STAGE_H * px) / STAGE_W); }
      labels.forEach((a, i) => labels.slice(i + 1).forEach((b) => expect(a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1, `${a.name} on ${b.name}`).toBe(false)));
    }
  });
});

const open = () => render(createElement(MemoryRouter, null, createElement(TryMotion)));
const says = () => screen.getByTestId('c02-says').textContent;
const theta = () => Number(screen.getByTestId('c02-experiment').getAttribute('data-theta'));
const slider = () => screen.getByLabelText(/^Cam angle:/);
const slide = (deg: number) => fireEvent.change(slider(), { target: { value: String(deg) } });
const pick = (group: string, option: string) => fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('radio', { name: option }));
const more = () => { const d = document.querySelector('details.vel-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };

describe('the three activities', () => {
  it('starts paused at 0° with the displacement diagram', () => {
    open();
    expect(theta()).toBe(0);
    expect(screen.getByTestId('c02-experiment').getAttribute('data-quantity')).toBe('s');
    expect(screen.getByTestId('c02-rate').textContent).toBe('Slowed down 20 times');
    expect(says()).toBe('');
  });
  it('speaks after one full turn', () => {
    open();
    slide(180);
    expect(says()).toBe('');
    slide(360);
    expect(says()).toBe('The follower rises 20 mm in the first 120°, waits for 60°, comes back in 90° and waits again for 90°.');
  });
  it('describes a law once its velocity is shown', () => {
    open();
    fireEvent.click(screen.getByTestId('c02-next'));
    pick('Law for the rise', 'Cycloidal');
    expect(says()).toBe('');
    fireEvent.click(screen.getByTestId('c02-show'));
    expect(says()).toContain('largest peak acceleration of the four, 12.6 m/s².');
    expect(screen.getByTestId('c02-diagram').textContent).toContain('Velocity (m/s)');
  });
  it('steps onto the start of the rise and names the jump', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: '3. Find the jumps' }));
    expect(theta()).toBe(350);
    for (let i = 0; i < 10; i++) fireEvent.click(screen.getByTestId('c02-forward'));
    expect(theta()).toBe(0);
    expect(says()).toBe('The acceleration goes from 0 to 9.87 m/s² in no time at all, so the jerk here is not a finite number.');
    pick('Law for the rise', 'Uniform velocity');
    expect(says()).toBe('The velocity goes from 0 to 0.200 m/s in no time at all, so the acceleration here is not a finite number.');
    expect(screen.getByTestId('c02-value').textContent).toContain('Not defined here');
    expect(screen.getByTestId('c02-not-finite').textContent).toContain('not finite');
  });
  // What answers a guess: absent on entry, shown after a guess, shown after the activity's action without one.
  const guess = (option: string) => fireEvent.click(within(screen.getByRole('group', { name: /^My guess/ })).getByRole('radio', { name: option }));
  const laws = () => { open(); fireEvent.click(screen.getByTestId('c02-next')); more(); };
  const lawsAbsent = () => {
    expect(screen.queryByTestId('c02-laws')).toBeNull();
    expect(screen.queryByTestId('c02-table')).toBeNull();
    expect(screen.getByTestId('c02-tables-held').textContent).toContain('after your guess');
  };
  const lawsPresent = () => {
    expect(screen.getByTestId('c02-laws').querySelectorAll('tbody tr')).toHaveLength(4);
    expect(screen.getByTestId('c02-table')).not.toBeNull();
    expect(screen.queryByTestId('c02-tables-held')).toBeNull();
  };
  it('holds back the table of the four laws on entry', () => {
    laws();
    lawsAbsent();
    pick('Law for the rise', 'Cycloidal');
    lawsAbsent();
  });
  it('shows the table of the four laws after a guess', () => {
    laws();
    guess('Cycloidal');
    lawsPresent();
  });
  it('shows the table of the four laws once the velocity is shown, without a guess', () => {
    laws();
    fireEvent.click(screen.getByTestId('c02-show'));
    lawsPresent();
  });
  const cycloidal = () => { open(); fireEvent.click(screen.getByRole('button', { name: '3. Find the jumps' })); more(); pick('Law for the rise', 'Cycloidal'); };
  // The first point drawn: at 0° when the rise is drawn, past the end of the rise when it is left blank.
  const firstX = () => Number(/^M([\d.]+)/.exec(screen.getByTestId('c02-diagram').querySelector('[data-series^=Acceleration] path')!.getAttribute('d')!)![1]);
  const riseAbsent = () => {
    expect(screen.queryByTestId('c02-joins')).toBeNull();
    expect(screen.queryByTestId('c02-jerk')).toBeNull();
    expect(screen.queryByTestId('c02-table')).toBeNull();
    expect(screen.getByTestId('c02-held').textContent).toContain('left blank');
    return firstX();
  };
  const risePresent = () => {
    expect(screen.getByTestId('c02-joins')).not.toBeNull();
    expect(screen.getByTestId('c02-jerk')).not.toBeNull();
    expect(screen.queryByTestId('c02-held')).toBeNull();
  };
  it('holds back the cycloidal rise on entry', () => {
    cycloidal();
    const blank = riseAbsent();
    fireEvent.change(slider(), { target: { value: '120' } });
    expect(screen.queryByTestId('c02-state')).toBeNull();
    guess('No, it does not');
    expect(firstX()).toBeLessThan(blank);
  });
  it('shows the cycloidal rise after a guess', () => {
    cycloidal();
    guess('Yes, it jumps');
    risePresent();
  });
  it('shows the cycloidal rise once the cam is stepped onto its start, without a guess', () => {
    cycloidal();
    for (let i = 0; i < 10; i++) fireEvent.click(screen.getByTestId('c02-forward'));
    risePresent();
    expect(says()).not.toBe('');
  });
  it('stops a step on a join that it would pass', () => {
    open();
    slide(117);
    fireEvent.keyDown(slider(), { key: 'ArrowRight' });
    expect(theta()).toBe(120);
  });
  it('keeps the previous motion when a value is refused', () => {
    open();
    more();
    const lift = screen.getByTestId('c02-field-lift');
    fireEvent.change(lift, { target: { value: '80' } });
    fireEvent.blur(lift);
    expect(screen.getByTestId('c02-error').textContent).toContain('The diagram shows the previous motion.');
    expect(screen.getByTestId('c02-times').textContent).toContain('the rise takes 0.100 s');
    fireEvent.change(lift, { target: { value: '30' } });
    fireEvent.blur(lift);
    expect(screen.queryByTestId('c02-error')).toBeNull();
    expect(screen.getByTestId('c02-follower').textContent).toContain('30 mm');
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
  });
});
