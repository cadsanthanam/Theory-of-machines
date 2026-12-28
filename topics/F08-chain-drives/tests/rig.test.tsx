// @vitest-environment jsdom
// The drawings against the model's pins, the three activities and each section drawing itself.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import { HINTS } from '../content';
import Lab from '../Lab';
import { askFor, askedFor } from '../labCase';
import { DriveDrawing, SprocketDrawing } from '../Rig';
import { TryChain } from '../TryChain';
import { driveCase, sprocketLayout } from '../view';

beforeEach(() => { vi.stubGlobal('matchMedia', () => ({ matches: true })); });
afterEach(() => { cleanup(); resetGearProblems(); vi.unstubAllGlobals(); });

describe('the drawings agree with the model', () => {
  it('draws one pin for each tooth, the straight part and, with values, both speeds', () => {
    const c = render(createElement(SprocketDrawing, { input: driveCase(), chiRad: 0, label: 's', values: true })).container;
    expect(c.querySelectorAll('[data-pin=wheel]')).toHaveLength(17);
    expect(c.querySelectorAll('[data-pin=strand]')).toHaveLength(sprocketLayout(driveCase(), 0).strandMm.length);
    expect(c.querySelector('[data-speed=along]')!.textContent).toContain('1.334 m/s');
    cleanup();
    const bare = render(createElement(SprocketDrawing, { input: driveCase(), chiRad: 0, label: 's', values: false })).container;
    expect(bare.textContent).not.toMatch(/\d/);
  });
  it('hides a tooth number that is still to be counted', () => {
    const c = render(createElement(DriveDrawing, { input: driveCase(), label: 'd', counted: { driver: true, driven: false }, distance: 'letter' })).container;
    expect(c.querySelector('[data-label=driver]')!.textContent).toBe('17 teeth');
    expect(c.querySelector('[data-label=driven]')!.textContent).toBe('? teeth');
    expect(c.querySelectorAll('[data-sprocket=driven] [data-pin=wheel]')).toHaveLength(38);
  });
});

const open = () => render(createElement(MemoryRouter, null, createElement(TryChain)));
const state = () => screen.getByTestId('f08-state').textContent;
const press = (id: string) => fireEvent.click(screen.getByTestId(id));
const more = () => { const d = document.querySelector('details.vel-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };
const activity = (name: string) => fireEvent.click(within(screen.getByRole('navigation', { name: 'Activities' })).getByRole('button', { name }));

describe('the activities', () => {
  it('shows no numbers on entry, and says what it found after one tooth of steps', () => {
    open();
    expect(screen.getByTestId('f08-sprocket').textContent).not.toMatch(/\d/);
    expect(screen.queryByTestId('f08-tiles')).toBeNull();
    for (let i = 0; i < 5; i++) press('f08-step');
    expect(screen.getByTestId('f08-tiles').textContent).toContain('1.357 m/s');
    for (let i = 0; i < 4; i++) press('f08-step');
    expect(state()).toBe('');
    press('f08-step');
    expect(state()).toContain('rises and falls 0.74 mm');
    expect(screen.getByTestId('f08-tiles').textContent).toContain('1.334 m/s');
    more();
    expect(screen.getByTestId('f08-tooth').querySelectorAll('tbody tr')).toHaveLength(3);
  });
  it('compares the ripple after two numbers of teeth have been played', () => {
    open();
    activity('2. Fewer teeth, rougher drive');
    press('f08-play');
    expect(state()).toBe('');
    fireEvent.click(screen.getByRole('radio', { name: '9 teeth' }));
    press('f08-play');
    expect(state()).toContain('With 9 teeth the speed ripples by 6.03 %.');
    expect(screen.getByTestId('f08-plot').textContent).toContain('17 teeth');
  });
  it('counts both sprockets, then chooses a whole number of links', () => {
    open();
    activity('3. Count teeth, not diameters');
    press('f08-count-driver');
    expect(state()).toBe('');
    press('f08-count-driven');
    expect(state()).toContain('134.2 rev/min');
    fireEvent.click(screen.getByRole('radio', { name: '500 mm' }));
    expect(state()).toContain('Round up to 92 links');
  });
  it('opens at the activity a worked example asks for, once', () => {
    askFor('A003');
    open();
    expect(screen.getByTestId('f08-experiment').getAttribute('data-activity')).toBe('A003');
    expect(askedFor()).toBeNull();
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
  });
  it('shows all six problems, with drawings, stepped hints and lab links', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    const cards = screen.getAllByTestId(/^gear-F08-P00\d$/);
    expect(cards).toHaveLength(6);
    const hints = ['F08-P001', 'F08-P002', 'F08-P003', 'F08-P004', 'F08-P005', 'F08-P006'].reduce((n, id) => n + (HINTS[id]?.length ?? 0), 0);
    expect(screen.queryAllByTestId('f08-hint')).toHaveLength(hints);
    expect(screen.getAllByTestId('f08-lab-link')).toHaveLength(2);
    for (const id of ['P001', 'P002', 'P003', 'P005']) expect(screen.getByTestId('gear-F08-' + id).querySelector('figure svg')).not.toBeNull();
  });
});
