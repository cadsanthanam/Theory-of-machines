// @vitest-environment jsdom
// The plots and bars, the three activities, the hints and each section of the lesson drawing itself. Expected numbers are the sentences of the
// manuscript, which tests/content.test.ts and tests/view.test.ts hold to the Python reference.
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import { figures } from '../Figures';
import Lab from '../Lab';
import { FIGURES, lesson } from '../lesson';
import { BAR_RANGE, ENERGY_Y, TORQUE_Y } from '../Plots';
import { TryCycle } from '../TryCycle';
import { CONTROLS, curve, params, runOf } from '../view';

afterEach(() => { cleanup(); resetGearProblems(); vi.unstubAllGlobals(); });
const open = () => render(createElement(MemoryRouter, null, createElement(TryCycle)));
const says = () => screen.getByTestId('d05-says').textContent;
const readout = () => [...screen.getByTestId('d05-readouts').querySelectorAll('dd')].map((d) => d.textContent);
const angle = () => screen.getByTestId('d05-experiment').getAttribute('data-angle');
const work = (name: string) => Number(screen.getByTestId('d05-bars').querySelector(`[data-stroke=${name}]`)!.getAttribute('data-work'));
const activity = (n: 1 | 2 | 3) => fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${n}\\. `) }));
const openAt = (address: string) => render(createElement(MemoryRouter, { initialEntries: [address] }, createElement(TryCycle)));
const more = () => { const d = document.querySelector('.d05-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };
const box = (testId: string) => screen.getByTestId(testId).querySelector('input[type=text]') as HTMLInputElement;
const type = (testId: string, v: string) => fireEvent.change(box(testId), { target: { value: v } });
const cursor = (deg: number) => fireEvent.change(screen.getByRole('slider', { name: /Crank angle from the start of suction/ }), { target: { value: String(deg) } });

describe('the fixed axes', () => {
  it('hold every curve and bar the sliders can make', () => {
    const range = (c: { min: number; max: number }) => [c.min, c.max] as const;
    for (const compression of range(CONTROLS.compressionJ)) for (const expansion of range(CONTROLS.expansionJ)) for (const suction of range(CONTROLS.suctionJ)) for (const exhaust of range(CONTROLS.exhaustJ)) {
      const run = runOf(params([suction, compression, expansion, exhaust]));
      for (const p of curve(run, 2)) {
        expect(p.torqueNm).toBeGreaterThanOrEqual(TORQUE_Y.min); expect(p.torqueNm).toBeLessThanOrEqual(TORQUE_Y.max);
        expect(p.energyJ).toBeGreaterThanOrEqual(ENERGY_Y.min); expect(p.energyJ).toBeLessThanOrEqual(ENERGY_Y.max);
      }
      for (const w of [suction, compression, expansion, exhaust, run.netWorkPerCycleJ]) { expect(w).toBeGreaterThanOrEqual(BAR_RANGE.min); expect(w).toBeLessThanOrEqual(BAR_RANGE.max); }
    }
  });
});

describe('activity 1: four strokes, one that pays', () => {
  it('starts at the start of suction with no torque, the four bars, and nothing said yet', () => {
    open();
    expect(angle()).toBe('0');
    expect(screen.getByTestId('d05-state').textContent).toBe('At 0°, in suction, the torque on the crank is 0 N·m.');
    expect([work('suction'), work('compression'), work('expansion'), work('exhaust'), work('net')]).toEqual([-30, -220, 1050, -50, 750]);
    expect(says()).toBe('');
    expect(screen.queryByTestId('d05-energy')).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: 'Close to zero' }));
    expect(document.body.textContent).not.toMatch(/Right\.|Not quite|correct answer/);
  });
  it('says the sentence of the manuscript once the cursor moves, and lists the strokes in More', () => {
    open();
    cursor(450);
    expect(screen.getByTestId('d05-state').textContent).toBe('At 450°, in expansion, the torque on the crank is 668.5 N·m.');
    expect(says()).toBe('Only the expansion stroke drives the crank: +1050 J. Suction, compression and exhaust take back 30, 220 and 50 J. That leaves 750 J per cycle, so the mean torque is 750 ÷ 4π = 59.68 N·m, less than a tenth of the 668.5 N·m peak.');
    more();
    expect(screen.getByTestId('d05-strokes').querySelectorAll('tbody tr')).toHaveLength(4);
    expect(screen.getByTestId('d05-table').querySelectorAll('tbody tr')).toHaveLength(49);
  });
  it('turns the cursor over the cycle with Play and stops at its end', () => {
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => frames.push(f));
    vi.stubGlobal('cancelAnimationFrame', () => undefined);
    open();
    fireEvent.click(screen.getByTestId('d05-play'));
    let now = 0;
    for (let i = 0; i < 60 && frames.length && angle() !== '720'; i++) { const f = frames.shift()!; now += 250; act(() => f(now)); }
    expect(angle()).toBe('720');
    expect(screen.getByTestId('d05-play').textContent).toBe('Play');
  });
});

describe('activity 2: from work to power', () => {
  it('keeps the power back until there is a guess or a move, then says why a cycle takes two turns', () => {
    open();
    activity(2);
    expect(readout()[2]).toBe('Guess or change the speed');
    fireEvent.click(screen.getByRole('radio', { name: '18750 W' }));
    expect(readout()[2]).toBe('9375 W (9.375 kW)');
    expect(says()).toBe('');
    type('d05-rpm', '3000');
    expect(readout()[2]).toBe('18750 W (18.75 kW)');
    type('d05-rpm', '1500');
    expect(says()).toContain('not 18750 W. At 3000 rev/min it is 18750 W');
    more();
    expect(document.body.textContent).toContain('0.2206 kg·m²');
    expect(document.body.textContent).toContain('the power is 3750 W');
    type('d05-rpm', '0');
    expect(screen.getByTestId('d05-invalid').textContent).toContain('Choose a speed above zero.');
    expect(readout()[2]).toBe('9375 W (9.375 kW)');
    fireEvent.click(screen.getByTestId('d05-reset'));
    expect(screen.queryByTestId('d05-invalid')).toBeNull();
    expect(readout()[2]).toBe('Guess or change the speed');
  });
  it('takes a value of the learner’s own as a guess', () => {
    open();
    activity(2);
    fireEvent.change(screen.getByTestId('d05-own'), { target: { value: '12000' } });
    expect(readout()[2]).toBe('9375 W (9.375 kW)');
  });
});

describe('activity 3: what the flywheel must carry', () => {
  it('hides the energy curve until it is asked for, then reads where it is lowest and highest', () => {
    open();
    activity(3);
    expect(readout()[3]).toBe('Show the curve');
    fireEvent.click(screen.getByTestId('d05-show'));
    expect(screen.getByTestId('d05-energy')).toBeTruthy();
    expect(readout()[3]).toBe('870.9 J');
    expect(says()).toContain('lowest at 368.0°, just after the working stroke starts, and highest at 532.0°, just before it ends: a swing of 870.9 J, 1.161 times the work per cycle.');
    expect(says()).toContain('the flywheel needs 0.8824 kg·m².');
    type('d05-work-1', '-320');
    expect(says()).toContain('With compression at −320 J the work is 650 J (8125 W) and the swing grows to 893.8 J.');
    expect(screen.getByTestId('d05-torque').querySelectorAll('[data-series]')).toHaveLength(2);
    // the flywheel is that of the engine on the stage, not of the starting one
    expect(says()).toContain('the flywheel needs 0.9056 kg·m².');
    expect(says()).not.toContain('0.8824');
    type('d05-work-1', '-220');
    type('d05-work-2', '300');
    expect(screen.getByTestId('d05-state').textContent).toContain('It can keep turning only if nothing is connected to it.');
    type('d05-work-2', '250');
    expect(screen.getByTestId('d05-state').textContent).toContain('something must drive it');
    more();
    expect(screen.getByTestId('d05-coefficient').textContent).toMatch(/this cycle gives no work to compare with\.$/);
    expect(screen.getByTestId('d05-coefficient').textContent).not.toContain('..');
    expect(screen.getByTestId('d05-table').textContent).not.toContain('0.000000');
    type('d05-work-2', '5000');
    expect(screen.getByTestId('d05-invalid').textContent).toContain('Use from 0 to 2000.');
    expect(work('expansion')).toBe(250);
    fireEvent.click(screen.getByTestId('d05-reset'));
    expect(work('expansion')).toBe(1050);
    expect(screen.queryByTestId('d05-energy')).toBeNull();
  });
});

describe('the shape of the strokes', () => {
  it('draws the real crank beside the triangles and says what differs', () => {
    open();
    activity(3);
    more();
    fireEvent.click(screen.getByRole('radio', { name: /A steady gas load through a real crank/ }));
    // the two swings are not given while the energy curve is hidden
    expect(says()).toContain('each stroke does the same work as before. The expansion torque');
    expect(says()).not.toContain('swing of energy');
    fireEvent.click(screen.getByTestId('d05-show'));
    expect(says()).toContain('The expansion torque is largest at 435.1°: 546.1 N·m, against 668.5 N·m for the triangle. The swing of energy is 869.9 J, against 870.9 J.');
    const names = () => [...screen.getByTestId('d05-torque').querySelectorAll('[data-series]')].map((g) => g.getAttribute('data-series'));
    expect(names().sort()).toEqual(['Real crank', 'Triangles']);
    expect([work('expansion'), readout()[1]]).toEqual([1050, '59.68 N·m']);
    type('d05-work-2', '1250');
    expect(names().sort()).toEqual(['Changed', 'Starting engine']);
    fireEvent.click(screen.getByTestId('d05-reset'));
    expect(names()).toEqual(['Torque']);
  });
});

describe('the stored energy at the cursor', () => {
  it('is read out only where the energy curve is shown', () => {
    open();
    cursor(450);
    expect(screen.getByTestId('d05-state').textContent).not.toContain('stored energy');
    activity(3);
    cursor(180);
    expect(screen.getByTestId('d05-state').textContent).not.toContain('stored energy');
    fireEvent.click(screen.getByTestId('d05-show'));
    expect(screen.getByTestId('d05-state').textContent).toContain('The stored energy there is −217.5 J.');
  });
});

describe('the areas above and below the mean', () => {
  it('are hatched two different ways', () => {
    open();
    cursor(10);
    const box = document.querySelector<HTMLElement>('.d05-hatched')!, turns = [...box.querySelectorAll('pattern')].map((p) => p.getAttribute('patternTransform'));
    expect(turns).toEqual(['rotate(45)', 'rotate(-45)']);
    for (const side of ['up', 'down']) {
      const id = /url\(#(.+)\)/.exec(box.style.getPropertyValue('--d05-' + side))![1]!;
      expect(document.getElementById(id)!.tagName.toLowerCase()).toBe('pattern');
    }
  });
});

describe('an activity that has been done', () => {
  it('keeps its mark after the learner moves on', () => {
    open();
    const mark = (n: number) => screen.getByRole('navigation', { name: 'Activities' }).querySelectorAll('button')[n - 1]!.getAttribute('data-done');
    expect([mark(1), mark(2), mark(3)]).toEqual([null, null, null]);
    cursor(400);
    expect(mark(1)).toBe('true');
    activity(3);
    fireEvent.click(screen.getByTestId('d05-show'));
    expect([mark(1), mark(3)]).toEqual(['true', null]);
    type('d05-work-1', '-320');
    fireEvent.click(screen.getByTestId('d05-reset'));
    expect(mark(3)).toBe('true');
    activity(2);
    expect([mark(1), mark(2), mark(3)]).toEqual(['true', null, 'true']);
    expect(screen.getByRole('button', { name: /^1\. .*\(done\)$/ })).toBeTruthy();
  });
});

describe('a worked example opened in the Experiment', () => {
  it('is offered under the five worked examples that are one engine each, and under no practice problem', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    expect([...document.querySelectorAll('[data-testid^=d05-open-]')].map((a) => [a.getAttribute('data-testid'), a.getAttribute('href')])).toEqual(
      ['P001', 'P003', 'P005', 'P007', 'P008'].map((id) => ['d05-open-' + id, `/lab/D05/experiment?case=${id}`]));
  });
  it('loads its engine, keeps it through Reset this, and leaves it on another activity', () => {
    openAt('/lab/D05/experiment?case=P007');
    expect(screen.getByTestId('d05-experiment').getAttribute('data-activity')).toBe('3');
    expect([work('expansion'), work('net')]).toEqual([280, -20]);
    expect(screen.getByTestId('d05-energy')).toBeTruthy();
    expect(screen.getByTestId('d05-instruction').textContent).toBe('Change one stroke at a time.');
    expect(screen.getByTestId('d05-case').textContent).toContain('only 280 J');
    // the sentence about the usual starting engine does not stand beside a loaded one
    expect(document.querySelector('.vel-step')).toBeNull();
    type('d05-work-2', '1250');
    fireEvent.click(screen.getByTestId('d05-reset'));
    expect(work('expansion')).toBe(280);
    activity(1);
    expect([work('expansion'), screen.queryByTestId('d05-case')]).toEqual([1050, null]);
    activity(3);
    expect(work('expansion')).toBe(1050);
  });
  it('opens the real-crank engine of the first example, and ignores a name it does not have', () => {
    openAt('/lab/D05/experiment?case=P001');
    expect(screen.getByTestId('d05-torque').querySelectorAll('[data-series]')).toHaveLength(2);
    expect(screen.getByTestId('d05-case').textContent).toContain('a crank of 40 mm and a rod of 140 mm');
    cleanup();
    openAt('/lab/D05/experiment?case=P009');
    expect([screen.queryByTestId('d05-case'), angle()]).toEqual([null, '0']);
  });
});

describe('the hints', () => {
  it('open one at a time on a question', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'assessment' })));
    const card = screen.getByTestId('gear-D05-P108');
    fireEvent.click(within(card).getByTestId('d05-hint'));
    fireEvent.click(within(card).getByTestId('d05-hint'));
    fireEvent.click(within(card).getByTestId('d05-hint'));
    expect(within(card).getByTestId('d05-hints').querySelectorAll('li')).toHaveLength(3);
    expect(within(card).queryByTestId('d05-hint')).toBeNull();
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
    for (const svg of container.querySelectorAll('svg[role=img]')) expect(svg.getAttribute('aria-label')!.length).toBeGreaterThan(20);
  });
  it('has a drawing for every figure the lesson names', () => {
    const keys = [lesson.overview.figure, ...lesson.concepts.flatMap((c) => (c.figure ? [c.figure] : []))];
    for (const key of keys) { expect(figures[key], key).toBeTruthy(); expect(FIGURES[key], key).toBeTruthy(); }
  });
});

describe('what answers a guess waits for the guess or the action', () => {
  const meanLine = () => screen.getByTestId('d05-torque').textContent!.includes('mean ');
  const guess = () => fireEvent.click(screen.getAllByRole('radio')[0]!);
  it('activity 1: no mean line, mean torque or table of means on entry', () => {
    const check = () => { more(); return [meanLine(), readout()[1] !== 'Guess or move the cursor', screen.queryByTestId('d05-table') !== null]; };
    open();
    expect(check()).toEqual([false, false, false]);
    expect(screen.getByTestId('d05-torque').querySelector('svg')!.getAttribute('aria-label')).not.toContain('mean');
    guess();
    expect(check()).toEqual([true, true, true]);
    cleanup();
    open();
    cursor(400);
    expect(check()).toEqual([true, true, true]);
  });
  it('activity 2: no power under More until a guess or a change of speed, and the cursor alone does not count', () => {
    const shown = () => { more(); return document.querySelector('.d05-more')!.textContent!.includes('the power is 3750 W'); };
    open();
    activity(2);
    expect(shown()).toBe(false);
    cursor(400);
    expect([shown(), readout()[2]]).toEqual([false, 'Guess or change the speed']);
    guess();
    expect(shown()).toBe(true);
    cleanup();
    open();
    activity(2);
    type('d05-rpm', '3000');
    expect(shown()).toBe(true);
  });
});
