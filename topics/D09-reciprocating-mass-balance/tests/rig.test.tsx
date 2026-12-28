// @vitest-environment jsdom
// The screens of D09: the three activities, the two cases opened from a solved problem, and each section drawing itself. The sentences
// are those of the manuscript; the numbers themselves are checked against the reference elsewhere.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import { practice } from '../content';
import Lab from '../Lab';

afterEach(() => { cleanup(); resetGearProblems(); vi.unstubAllGlobals(); });
type Section = 'intro' | 'concepts' | 'experiment' | 'solve' | 'assessment' | 'summary';
const open = (section: Section, search = '') => render(createElement(MemoryRouter, { initialEntries: ['/lab/D09/' + section + search] }, createElement(Lab, { section })));
const click = (id: string, inside: HTMLElement = document.body) => fireEvent.click(within(inside).getByTestId(id));
const text = (id: string) => screen.getByTestId(id).textContent;
const says = () => text('d09-says');
const slider = () => screen.getByTestId('d09-angle') as HTMLInputElement;
const turnTo = (deg: number) => fireEvent.change(slider(), { target: { value: String(deg) } });
const activity = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const radio = (name: string) => fireEvent.click(screen.getByRole('radio', { name }));
const openMore = () => { const d = screen.getByText('More', { selector: 'summary' }).parentElement as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };
const reducedMotion = () => vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), addEventListener() {}, removeEventListener() {} }));

describe('activity 1, two waves', () => {
  it('starts paused with an empty plot, the force on the frame drawn and nothing said', () => {
    open('experiment');
    expect([says(), text('d09-at'), text('d09-angle-text')]).toEqual(['', '', '0°']);
    expect(screen.getByTestId('d09-curve').getAttribute('data-upto')).toBe('0');
    expect(screen.getByTestId('d09-side').getAttribute('aria-label')).toBe('Side view. Crank at 0°. The engine is pushed 411 N away from the shaft.');
    expect(screen.getByTestId('d09-side').querySelector('[data-force=along]')!.textContent).toBe('411 N');
    expect(screen.getByTestId('d09-side').querySelector('[data-force=across]')).toBeNull();
    expect(text('d09-badge')).toBe('Shown slowed: the real engine turns at 955 rev/min.');
    expect(screen.queryByTestId('d09-done')).toBeNull();
  });
  it('draws the curves as the cursor goes, says the forces there, and is done at both ends and the quarter turn', () => {
    open('experiment');
    turnTo(60);
    expect(says()).toBe('Once a turn plus twice a turn comes within 4 N of the true force, out of 411 N.');
    expect(text('d09-at')).toBe('At 60° the true force is 114 N away from the shaft; the primary is 160 N away from the shaft and the secondary 45.7 N toward it.');
    expect(screen.getByTestId('d09-curve').getAttribute('data-upto')).toBe('60');
    turnTo(0);
    turnTo(90);
    expect(screen.queryByTestId('d09-done')).toBeNull();
    turnTo(180);
    expect(screen.getByTestId('d09-curve').getAttribute('data-upto')).toBe('180');
    expect(text('d09-done')).toContain('One force, two rhythms');
  });
  it('moves the cursor 1° by arrow key and 10° with Shift, and Reset this puts it back', () => {
    open('experiment');
    fireEvent.keyDown(slider(), { key: 'ArrowRight' });
    fireEvent.keyDown(slider(), { key: 'ArrowUp', shiftKey: true });
    expect(text('d09-angle-text')).toBe('11°');
    fireEvent.keyDown(slider(), { key: 'ArrowLeft' });
    expect(text('d09-angle-text')).toBe('10°');
    click('d09-reset');
    expect([text('d09-angle-text'), says()]).toEqual(['0°', '']);
  });
  it('keeps the parts of the force, the gap and the table under More', () => {
    open('experiment');
    openMore();
    fireEvent.change(within(screen.getByTestId('d09-exact-angle')).getByRole('textbox'), { target: { value: '90' } });
    expect(text('d09-angle-text')).toBe('90°');
    expect(text('d09-harmonics')).toContain('once a turn 320 N, twice a turn 93.4 N');
    expect(within(screen.getByTestId('d09-table')).getAllByRole('row')).toHaveLength(8);
    click('d09-step-10');
    expect(text('d09-angle-text')).toBe('80°');
    expect(text('d09-values')).toContain('40 mm');
  });
  it('with reduced motion, Run draws the whole curves and nothing turns', () => {
    reducedMotion();
    open('experiment');
    click('d09-play');
    expect([text('d09-angle-text'), screen.getByTestId('d09-curve').getAttribute('data-upto'), text('d09-badge')]).toEqual(['0°', '360', 'Turn the crank with its slider.']);
    expect(screen.getByTestId('d09-done')).toBeTruthy();
  });
});

describe('activity 2, a counterweight', () => {
  it('says what each share leaves, draws the arrow across, and is done after three shares', () => {
    open('experiment');
    activity('2. Add a counterweight');
    expect(says()).toBe('The shake is all along the stroke, up to 411 N.');
    expect(screen.queryByTestId('d09-before')).toBeNull();
    radio('½');
    expect(says()).toContain('160 N in every direction');
    expect(text('d09-before')).toBe('Changed: the counterweight share. With none, the force along the stroke reached 411 N.');
    turnTo(90);
    expect(screen.getByTestId('d09-side').querySelector('[data-force=across]')!.textContent).toBe('160 N');
    expect(screen.getByTestId('d09-side').querySelector('[data-counterweight]')).not.toBeNull();
    radio('⅔');
    expect(says()).toBe('Once a turn: 107 N along the stroke and 213 N across it.');
    expect(screen.queryByTestId('d09-done')).toBeNull();
    radio('1');
    expect(says()).toContain('320 N across it');
    expect(text('d09-done')).toContain('moves the shake');
    openMore();
    expect(within(screen.getByTestId('d09-residual')).getAllByRole('row')).toHaveLength(5);
    click('d09-reset');
    expect(says()).toBe('The shake is all along the stroke, up to 411 N.');
  });
});

describe('activity 3, more cylinders', () => {
  it('starts with two cylinders, closes or leaves the arrows open, and is done after three engines and the switch', () => {
    open('experiment');
    activity('3. More cylinders');
    expect(says()).toBe('The once-a-turn forces cancel but rock the engine with 32 N·m. Twice a turn, 183 N is left.');
    const diagram = () => screen.getByTestId('d09-diagram');
    expect(diagram().querySelector('[data-closed]')).not.toBeNull();
    radio('Twice a turn');
    expect(diagram().querySelector('[data-closed]')).toBeNull();
    expect(text('d09-legend')).toContain('sum, 2 of one arrow');
    radio('3 cylinders');
    expect(says()).toContain('55.4 N·m once a turn and 15.8 N·m twice a turn');
    radio('4 cylinders');
    expect(says()).toBe('The once-a-turn forces and couples cancel. 366 N twice a turn is left.');
    expect(screen.queryByTestId('d09-done')).toBeNull();
    radio('6 cylinders');
    expect(says()).toContain('What is left, 0.29 N');
    expect(screen.getByTestId('d09-top').querySelectorAll('[data-cylinder]')).toHaveLength(6);
    expect(text('d09-done')).toContain('right order along the shaft');
    openMore();
    const rows = within(screen.getByTestId('d09-amplitudes')).getAllByRole('row');
    expect(rows[0]!.textContent).toBe('AmplitudeThis engine, 6 cylindersBefore, 4 cylinders');
    expect(rows[3]!.textContent).toBe('Twice-a-turn force0 N (balanced)366 N');
    expect(screen.getByTestId('d09-arms')).toBeTruthy();
    expect(within(screen.getByTestId('d09-engine-table')).getAllByRole('row')).toHaveLength(8);
  });
});

describe('a solved problem in the lab', () => {
  it('opens worked problem 1 with its counterweight, speed and longer scale', () => {
    open('experiment', '?case=P001');
    expect(text('d09-case')).toContain('One cylinder with a counterweight, at 600 rev/min.');
    expect(screen.queryByRole('navigation', { name: 'Activities' })).toBeNull();
    expect((screen.getByRole('radio', { name: '⅔' }) as HTMLInputElement).checked).toBe(true);
    expect(says()).toBe('Once a turn: 189 N along the stroke and 379 N across it.');
    expect(text('d09-axis')).toContain('−750 to +750 N');
    turnTo(30);
    expect(screen.getByTestId('d09-side').querySelector('[data-force=across]')!.textContent).toBe('189 N');
  });
  it('opens practice problem 3 as its engine', () => {
    open('experiment', '?case=P007');
    expect(text('d09-case')).toContain('Four cylinders in line, at 3000 rev/min.');
    expect(screen.getByTestId('d09-top').querySelectorAll('[data-cylinder]')).toHaveLength(4);
    expect(says()).toBe('The once-a-turn forces and couples cancel. 6000 N twice a turn is left.');
    expect(screen.queryByRole('radio', { name: '6 cylinders' })).toBeNull();
  });
});

describe('the written sections', () => {
  it('shows the Overview, seven concepts with their drawings, and the Recap', () => {
    open('intro');
    expect(screen.getByRole('heading', { name: 'Why can a rotating counterweight never fully balance a piston?' })).toBeTruthy();
    cleanup();
    open('concepts');
    expect(document.querySelectorAll('[data-concept]')).toHaveLength(7);
    for (const key of ['endForces', 'waves', 'counterweights', 'triangles', 'rocking']) expect(document.querySelector(`[data-figure=${key}]`), key).not.toBeNull();
    cleanup();
    open('summary');
    expect(within(screen.getByRole('region', { name: 'Table of formulas' })).getAllByRole('row')).toHaveLength(7);
  });
  it('gives each practice problem its hints one at a time and keeps the lab link of problem 3 for a right answer', () => {
    open('solve');
    expect(document.querySelectorAll('.gear-card')).toHaveLength(8);
    expect(screen.getByTestId('d09-open-P001')).toBeTruthy();
    const card = screen.getByTestId('gear-D09-P007');
    expect(within(card).queryByTestId('gear-hint-button')).toBeNull();
    click('d09-hint', card);
    expect(within(card).getByTestId('d09-hints').querySelectorAll('li')).toHaveLength(1);
    click('d09-hint', card);
    expect(within(card).queryByTestId('d09-hint')).toBeNull();
    expect(within(card).queryByTestId('d09-open-P007')).toBeNull();
  });
  it('opens the lab link of practice problem 3 after a right answer, without the solution', async () => {
    open('solve');
    const card = screen.getByTestId('gear-D09-P007');
    for (const f of practice.find((p) => p.id === 'D09-P007')!.fields) {
      if (f.kind === 'number') fireEvent.change(card.querySelector(`#D09-P007-${f.id}`)!, { target: { value: f.expected.toFixed(f.decimals) } });
      else if (f.kind === 'choice') fireEvent.click(within(card).getByRole('radio', { name: f.options[f.answer]! }));
    }
    click('gear-check', card);
    expect(within(card).getByTestId('gear-result').textContent).toMatch(/^Right\./);
    expect(await within(card).findByTestId('d09-open-P007')).toBeTruthy();
    expect(within(card).queryByTestId('gear-solution')).toBeNull();
  });
  it('asks six questions, none of them opened', () => {
    open('assessment');
    expect(document.querySelectorAll('.gear-card')).toHaveLength(6);
    expect(screen.getAllByTestId('d09-hint')).toHaveLength(6);
    expect(screen.queryByTestId('gear-solution-button')).toBeNull();
    expect(document.querySelector('[data-testid^=d09-open]')).toBeNull();
  });
});

describe('what answers a guess', () => {
  const guess = (option: string) => fireEvent.click(screen.getByRole('radio', { name: option }));
  it('the guess stands above the stage', () => {
    open('experiment');
    const first = screen.getByRole('radio', { name: 'tiny' }), stage = screen.getByTestId('d09-side');
    expect(first.compareDocumentPosition(stage) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it('activity 1 keeps the sizes of the two parts back until a guess or a run', () => {
    open('experiment');
    openMore();
    expect(screen.queryByTestId('d09-more-waves')).toBeNull();
    expect(screen.queryByTestId('d09-harmonics')).toBeNull();
    expect(text('d09-more-wait')).toContain('once you have made your guess or');
    guess('tiny');
    expect(text('d09-harmonics')).toContain('twice a turn 93.4 N');
    click('d09-reset');
    openMore();
    expect(screen.queryByTestId('d09-harmonics')).toBeNull();
    turnTo(30);
    expect(text('d09-harmonics')).toContain('twice a turn 93.4 N');
  });
  it('activity 2 keeps the table of all four shares back until a guess or a counterweight', () => {
    open('experiment');
    activity('2. Add a counterweight');
    openMore();
    expect(screen.queryByTestId('d09-residual')).toBeNull();
    expect(screen.queryByTestId('d09-half')).toBeNull();
    // what the stage shows may be read: no counterweight
    expect(screen.getByTestId('d09-table')).toBeTruthy();
    guess('removes the shake');
    expect(screen.getByTestId('d09-residual')).toBeTruthy();
    expect(screen.getByTestId('d09-half')).toBeTruthy();
    click('d09-reset');
    openMore();
    expect(screen.queryByTestId('d09-residual')).toBeNull();
    radio('1');
    radio('0');
    expect(screen.getByTestId('d09-residual')).toBeTruthy();
  });
});

describe('small repairs on the screens', () => {
  it('names a typed angle it cannot use, and says where the crank still is', () => {
    open('experiment');
    openMore();
    const box = () => within(screen.getByTestId('d09-exact-angle')).getByRole('textbox');
    fireEvent.change(box(), { target: { value: '45' } });
    fireEvent.change(box(), { target: { value: '450' } });
    expect(screen.getByTestId('d09-exact-angle').textContent).toContain('Type an angle from 0 to 360°. The crank is still at 45°.');
    fireEvent.change(box(), { target: { value: '60' } });
    expect(screen.getByTestId('d09-exact-angle').textContent).not.toContain('still at');
  });
  it('labels the middle cylinder without a sign', () => {
    open('experiment');
    activity('3. More cylinders');
    radio('3 cylinders');
    const z = [...screen.getByTestId('d09-top').querySelectorAll('[data-label=z]')].map((t) => t.textContent);
    expect(z).toEqual(['z −100', 'z 0', 'z +100']);
  });
  it('names the card a lab case comes from', () => {
    open('experiment', '?case=P001');
    expect(text('d09-case')).toContain('Worked example 1');
    cleanup();
    open('experiment', '?case=P007');
    expect(text('d09-case')).toContain('Practice 3');
  });
});
