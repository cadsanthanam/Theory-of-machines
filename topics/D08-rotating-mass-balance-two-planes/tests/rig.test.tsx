// @vitest-environment jsdom
// The screens of D08: the three activities, the case opened from a solved problem, the drawing kit and its marking, and each section
// drawing itself. Forces and angles are those of the manuscript; the numbers themselves are checked against the reference elsewhere.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import { resetDrawings } from '../Kit';
import Lab from '../Lab';

afterEach(() => { cleanup(); resetGearProblems(); resetDrawings(); vi.unstubAllGlobals(); });
type Section = 'intro' | 'concepts' | 'experiment' | 'solve' | 'assessment' | 'summary';
const open = (section: Section, search = '') => render(createElement(MemoryRouter, { initialEntries: ['/lab/D08/' + section + search] }, createElement(Lab, { section })));
const click = (id: string, inside: HTMLElement = document.body) => fireEvent.click(within(inside).getByTestId(id));
const text = (id: string) => screen.getByTestId(id).textContent;
const says = () => text('d08-says');
const slider = () => screen.getByTestId('d08-angle') as HTMLInputElement;
const commitAt = (deg: number) => { fireEvent.change(slider(), { target: { value: String(deg) } }); fireEvent.pointerUp(slider()); };
const plane = (name: 'In plane L' | 'In plane M') => fireEvent.click(screen.getByRole('radio', { name }));
const activity = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const polygon = () => screen.getByTestId('d08-polygon');
const reducedMotion = () => vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), addEventListener() {}, removeEventListener() {} }));

describe('activity 1, balanced at rest', () => {
  it('starts on the knife edges with a closed force polygon, stays put on Release and shakes on Play', () => {
    open('experiment');
    expect(screen.getByTestId('d08-side').getAttribute('aria-label')).toBe('Side view of the shaft. The shaft rests on two level knife edges and does not turn. Its masses: 1.0 kg at 0°, 200 mm along; 1.0 kg at 180°, 600 mm along.');
    expect(screen.getByTestId('d08-side').querySelectorAll('[data-support=knife]')).toHaveLength(2);
    expect(screen.getByTestId('d08-side').querySelector('[data-force]')).toBeNull();
    expect(polygon().getAttribute('aria-label')).toBe('Force polygon, on the shaft, head to tail: 100 kg·mm, 100 kg·mm. It closes.');
    expect(says()).toBe('');
    click('d08-release');
    expect(says()).toBe('The shaft stays where it is put.');
    expect(screen.queryByTestId('d08-done')).toBeNull();
    click('d08-play');
    expect(says()).toBe('Spinning at 900 rev/min, each bearing is pushed 444 N, in opposite directions.');
    expect(screen.getByTestId('d08-side').querySelectorAll('[data-force]')).toHaveLength(2);
    expect(screen.getByTestId('d08-side').querySelectorAll('[data-support=bearings]')).toHaveLength(2);
    expect(text('d08-play')).toBe('Pause');
    expect(text('d08-badge')).toBe('Shown slowed: the real shaft turns at 900 rev/min.');
    expect(text('d08-done')).toContain('A closed force polygon does not mean a quiet shaft.');
    expect(text('d08-more-pair')).toContain('355 N·m');
    click('d08-reset');
    expect([says(), screen.queryByTestId('d08-done')]).toEqual(['', null]);
  });
  it('turns the shaft to a typed rotor angle and in steps of 5 degrees', () => {
    open('experiment');
    click('d08-release');
    click('d08-play');
    click('d08-play');
    fireEvent.change(screen.getByTestId('d08-rotor').querySelector('input[type=text]')!, { target: { value: '90' } });
    expect(screen.getByTestId('d08-end').getAttribute('aria-label')).toBe('End view from the right-hand end. Shaft turned 90°. Bearing A is pushed 444 N toward 90°, bearing B 444 N toward 270°.');
    click('d08-forward');
    expect(screen.getByTestId('d08-end').getAttribute('data-phi')).toBe('95.00');
  });
});

describe('activity 2, one plane is not enough', () => {
  it('adds the one mass in plane L, and the couple polygon stays open', () => {
    open('experiment');
    activity('2. One plane only');
    expect(says()).toBe('The bearings feel 490 N and 398 N.');
    expect(polygon().querySelectorAll('[data-arrow=mass]')).toHaveLength(3);
    expect(polygon().querySelector('[data-total]')).not.toBeNull();
    click('d08-balance');
    expect(text('d08-added')).toBe('A mass of 0.167 kg is now in plane L, 125 mm from the axis, at 155°.');
    expect(says()).toContain('406 N');
    expect(screen.queryByTestId('d08-done')).toBeNull();
    click('d08-play');
    expect(says()).toBe('The shaft no longer rolls on knife edges, but at 900 rev/min each bearing is still pushed 406 N, in opposite directions.');
    expect(text('d08-before')).toBe('Before: 490 N at A and 398 N at B. With the mass in plane L: 406 N at A and 406 N at B.');
    expect(text('d08-done')).toContain('removes the force, not the couple');
    expect(screen.getByTestId('d08-other').getAttribute('aria-label')).toContain('It closes.');
  });
});

describe('activity 3, two planes', () => {
  const toThird = () => { open('experiment'); activity('3. Two planes'); };
  it('says what the bearings feel after each committed angle, and marks each polygon when it closes', () => {
    toThird();
    expect(says()).toBe('The bearings feel 1080 N and 403 N.');
    expect(polygon().getAttribute('data-testid')).toBe('d08-polygon');
    expect(polygon().getAttribute('aria-label')).toContain('Couple polygon about plane L');
    fireEvent.change(slider(), { target: { value: '44' } });
    expect(says()).toBe('The bearings feel 1080 N and 403 N.'); // a drag is not committed until it is released
    fireEvent.pointerUp(slider());
    expect(polygon().querySelector('[data-closed]')!.textContent).toBe('closed');
    expect(screen.queryByTestId('d08-done')).toBeNull();
    plane('In plane L');
    expect(polygon().getAttribute('aria-label')).toContain('Force polygon');
    commitAt(208);
    expect(says()).toBe('The bearings feel 2.33 N and 3.40 N, against 490 N and 398 N before. Both polygons close.');
    expect(polygon().querySelector('[data-closed]')).not.toBeNull();
    expect(text('d08-done')).toContain('quieten both bearings');
    expect(text('d08-before')).toBe('Before balancing: 490 N at A and 398 N at B. With both balance masses as set: 2.33 N at A and 3.40 N at B.');
  });
  it('moves by 1 degree with an arrow key and 10 with Shift, wrapping round', () => {
    toThird();
    fireEvent.keyDown(slider(), { key: 'ArrowLeft', shiftKey: true });
    expect(slider().value).toBe('350');
    fireEvent.keyDown(slider(), { key: 'ArrowRight' });
    expect(slider().value).toBe('351');
    expect(says()).toBe('The bearings feel 1080 N and 403 N.');
    fireEvent.keyUp(slider(), { key: 'ArrowRight' });
    expect(says()).not.toBe('The bearings feel 1080 N and 403 N.');
    expect(slider().getAttribute('aria-valuetext')).toBe('351 degrees');
  });
  it('counts as explored after ten committed angles', () => {
    toThird();
    for (let a = 1; a < 10; a += 1) commitAt(a * 10);
    expect(screen.queryByTestId('d08-done')).toBeNull();
    commitAt(100);
    expect(screen.getByTestId('d08-done')).toBeTruthy();
  });
  it('lists the near-best settings and the exact balance under More', () => {
    toThird();
    expect(text('d08-exact')).toContain('0.571 kg');
    expect(screen.getByTestId('d08-near').querySelectorAll('tbody tr')).toHaveLength(6);
    expect(text('d08-settings')).toContain('L 208° with M 44°');
  });
  it('with reduced motion offers no Play in the third activity and no turning in the first', () => {
    reducedMotion();
    open('experiment');
    expect(text('d08-play')).toBe('Run');
    click('d08-release');
    expect(says()).toBe('The shaft stays where it is put.');
    click('d08-play');
    expect(text('d08-play')).toBe('Run');
    expect(says()).toContain('444 N');
    activity('3. Two planes');
    expect(screen.queryByTestId('d08-play')).toBeNull();
  });
});

describe('a case opened from a solved problem', () => {
  it('puts the masses of worked problem 1 on the shaft, at its own speed, in the third activity', () => {
    open('experiment', '?case=P001');
    expect(text('d08-case')).toContain('Four masses, by parts');
    expect(screen.queryByRole('navigation', { name: 'Activities' })).toBeNull();
    expect(text('d08-badge')).toBe('Shown slowed: the real shaft turns at 600 rev/min.');
    expect(polygon().querySelectorAll('[data-arrow=mass]')).toHaveLength(4);
    const before = says();
    commitAt(90);
    expect(says()).not.toBe(before);
  });
  it('is linked from worked problems 1 and 3 at once, and from practice 1 only after a right answer or the solution', async () => {
    open('solve');
    expect(screen.getByTestId('d08-open-P001').getAttribute('href')).toBe('/lab/D08/experiment?case=P001');
    expect(screen.getByTestId('d08-open-P003').getAttribute('href')).toBe('/lab/D08/experiment?case=P003');
    expect(screen.queryByTestId('d08-open-P005')).toBeNull();
    expect(screen.queryByTestId('d08-open-P008')).toBeNull();
    const q = screen.getByTestId('gear-D08-P005');
    ['0.740', '249.9', '0.451', '36.9', '548', '334'].forEach((v, i) => fireEvent.change(q.querySelectorAll('.gear-field input[type=text]')[i]!, { target: { value: v } }));
    click('gear-check', q);
    expect(within(q).getByTestId('gear-result').textContent).toContain('Right.');
    await vi.waitFor(() => expect(screen.getByTestId('d08-open-P005').getAttribute('href')).toBe('/lab/D08/experiment?case=P005'));
  });
});

describe('the drawing kit', () => {
  const card = (id: string) => screen.getByTestId('gear-' + id);
  const arrow = (q: HTMLElement, angle: number, length: number) => {
    fireEvent.change(within(q).getByTestId('d08-draw-angle'), { target: { value: String(angle) } });
    fireEvent.change(within(q).getByTestId('d08-draw-length'), { target: { value: String(length) } });
    click('d08-place', q);
  };
  const tool = (q: HTMLElement, name: string) => fireEvent.click(within(within(q).getByRole('group', { name: 'Tools' })).getByRole('button', { name }));
  const side = (q: HTMLElement, from: number, to: number) => {
    tool(q, 'Closing side');
    fireEvent.change(within(q).getByTestId('d08-from'), { target: { value: String(from) } });
    fireEvent.change(within(q).getByTestId('d08-to'), { target: { value: String(to) } });
    click('d08-close', q);
    tool(q, 'Arrow');
  };
  const fill = (q: HTMLElement, rows: readonly (readonly number[])[]) => rows.forEach((row, i) => (['arm', 'mr', 'mrArm'] as const).forEach((key, k) =>
    fireEvent.change(within(q).getByTestId(`d08-cell-${i + 1}-${key}`), { target: { value: String(row[k]) } })));
  const typed = (q: HTMLElement, values: readonly string[]) => {
    values.forEach((v, i) => fireEvent.change(q.querySelectorAll('.gear-field input[type=text]')[i]!, { target: { value: v } }));
    click('gear-check', q);
    return within(q).getByTestId('gear-result').textContent!;
  };
  const TABLE_102 = [[100, 90, 9000], [250, 90, 22500], [500, 90, 45000]] as const;
  const couple102 = (q: HTMLElement) => { for (const [a, l] of [[30, 18], [150, 45], [270, 90]] as const) arrow(q, a, l); side(q, 0, 3); };
  const force102 = (q: HTMLElement) => { click('d08-tab-force', q); for (const a of [30, 150, 270]) arrow(q, a, 60); };
  const choose = (q: HTMLElement, group: RegExp, option: number) => fireEvent.click(within(within(q).getByRole('group', { name: group })).getAllByRole('radio')[option]!);
  const answer102 = (q: HTMLElement, couple: string, angle: string) => {
    choose(q, /force polygon close/, 0);
    choose(q, /couple polygon close/, 1);
    choose(q, /The shaft is/, 1);
    return typed(q, [couple, angle]);
  };

  it('does not mark a reading before there is a drawing', () => {
    open('assessment');
    expect(answer102(card('D08-P102'), '31500', '248.2')).toContain('Check your drawing first. Force polygon: Nothing is drawn yet.');
  });
  it('marks the readings of question 2 against the side the learner drew', () => {
    open('assessment');
    const q = card('D08-P102');
    fill(q, TABLE_102);
    couple102(q);
    force102(q);
    click('d08-kit-check', q);
    expect(within(q).getByTestId('d08-kit-result').textContent).toContain('Your table and both polygons are right.');
    expect(within(q).queryByTestId('d08-kit-exact')).toBeNull(); // a question keeps the exact values for the right answer
    click('d08-tab-couple', q);
    tool(q, 'Measure');
    expect(within(q).getByTestId('d08-measure').textContent).toBe('Closing side: length 63.0 units, direction 248.2°.');
    expect(answer102(q, '33000', '248.2')).toContain('It does not match your side from the start to the last head, which measures 63.0 units.');
    expect(answer102(q, '31500', '248.2')).toContain('Right.');
    expect(screen.getByTestId('gear-count').textContent).toBe('1 of 8 right so far');
  });
  it('checks the table first and then names the first arrow that is off, with three rungs of help', () => {
    open('assessment');
    const q = card('D08-P102'), result = () => within(q).getByTestId('d08-kit-result').textContent, rungs = () => within(q).getByTestId('d08-rungs').textContent;
    click('d08-kit-check', q);
    expect(result()).toBe('Table, mass 1, Arm (mm): fill this cell.');
    fill(q, TABLE_102);
    for (const [a, l] of [[30, 18], [150, 36], [270, 90]] as const) arrow(q, a, l);
    click('d08-kit-check', q);
    expect(result()).toBe('Couple polygon: Couple arrow 2 should be 45 units at 150°; yours is 36.0 units at 150.0°.');
    expect(q.querySelector('[data-faint]')).toBeNull();
    click('d08-kit-hint', q);
    expect(rungs()).toBe('Couple arrow 2 is the 0.6 kg mass: m r = 90 kg·mm, arm 250 mm, so m r × arm = 22500 kg·mm², 45 units at 150°.');
    click('d08-kit-hint', q);
    expect(q.querySelector('[data-highlight]')).not.toBeNull();
    expect(within(q).getByRole('button', { name: 'Arrow' }).getAttribute('data-hint')).toBe('true');
    click('d08-kit-hint', q);
    expect(q.querySelector('[data-faint]')).not.toBeNull();
    expect(within(q).getByTestId('d08-rungs').querySelectorAll('li')).toHaveLength(3);
  });
  it('builds both polygons of practice problem 2 and shows the exact values after Check', () => {
    open('solve');
    const q = card('D08-P006'), result = () => within(q).getByTestId('d08-kit-result').textContent;
    fill(q, [[100, 120, 12000], [350, 110, 38500], [550, 108, 59400]]);
    for (const [a, l] of [[70, 12], [190, 38.5], [310, 59.4]] as const) arrow(q, a, l);
    side(q, 3, 0);
    click('d08-tab-force', q);
    for (const [a, l] of [[70, 60], [190, 55], [310, 54]] as const) arrow(q, a, l);
    click('d08-kit-check', q);
    expect(result()).toContain('Force polygon: Add the M balance arrow to the force polygon before you close it.');
    arrow(q, 96.1, 29.4);
    side(q, 4, 0);
    click('d08-kit-check', q);
    expect(result()).toContain('Your table and both polygons are right.');
    expect(result()).toContain('Exact values from the model: U_z = 41140 kg·mm² at 276.1°');
    expect(typed(q, ['0.579', '273.4', '0.55', '96.1'])).toContain('It does not match your closing side');
    expect(typed(q, ['0.579', '273.4', '0.490', '96.1'])).toContain('Right.');
  });
  it('can be edited in the list, undone, redone and cleared', () => {
    open('assessment');
    const q = card('D08-P102'), arrows = () => q.querySelectorAll('[data-testid=d08-surface] [data-arrow=mass]').length;
    arrow(q, 0, 40);
    arrow(q, 90, 20);
    const length = within(q).getAllByLabelText('Length (units)', { selector: '.d08-row input' })[1]!;
    fireEvent.change(length, { target: { value: '30' } });
    fireEvent.blur(length);
    expect(q.querySelector('.d08-list')!.textContent).toContain('Arrow 2, from (40.0, 0.0)');
    expect((length as HTMLInputElement).value).toBe('30');
    click('d08-kit-undo', q);
    expect(arrows()).toBe(2);
    click('d08-kit-undo', q);
    expect(arrows()).toBe(1);
    click('d08-kit-redo', q);
    expect(arrows()).toBe(2);
    click('d08-tab-force', q);
    expect(arrows()).toBe(0);
    click('d08-tab-couple', q);
    click('d08-clear', q);
    expect(arrows()).toBe(2);
    click('d08-clear-yes', q);
    expect(arrows()).toBe(0);
  });
  it('places an arrow from the keyboard on the surface', () => {
    open('assessment');
    const q = card('D08-P102'), surface = within(q).getByTestId('d08-surface');
    for (let i = 0; i < 3; i++) fireEvent.keyDown(surface, { key: 'ArrowLeft', shiftKey: true });
    for (let i = 0; i < 18; i++) fireEvent.keyDown(surface, { key: 'ArrowUp' });
    fireEvent.keyDown(surface, { key: 'ArrowUp', shiftKey: true });
    fireEvent.keyDown(surface, { key: 'Enter' });
    expect(q.querySelector('.d08-list')!.textContent).toContain('Arrow 1, from (0.0, 0.0)');
    expect([...q.querySelectorAll('.d08-row input')].map((e) => (e as HTMLInputElement).value)).toEqual(['30', '14']);
  });
  it('draws worked problem 2 one step at a time', async () => {
    open('solve');
    const q = card('D08-P002'), drawing = () => within(q).getByTestId('d08-worked-drawing');
    const counts = () => [drawing().getAttribute('data-couple'), drawing().getAttribute('data-force'), q.querySelectorAll('[data-testid^=d08-worked] [data-arrow=closing]').length];
    expect(counts()).toEqual(['0', '0', 0]);
    for (let i = 0; i < 3; i++) click('gear-step', q);
    await vi.waitFor(() => expect(counts()).toEqual(['3', '0', 0]));
    for (let i = 0; i < 3; i++) click('gear-step', q);
    await vi.waitFor(() => expect(counts()).toEqual(['3', '4', 2]));
  });
});

describe('hints', () => {
  it('opens them one at a time, and the card offers no second hint button', () => {
    open('solve');
    const q = screen.getByTestId('gear-D08-P005');
    expect(within(q).queryByTestId('gear-hint-button')).toBeNull();
    click('d08-hint', q);
    expect(within(q).getByTestId('d08-hints').querySelectorAll('li')).toHaveLength(1);
    click('d08-hint', q);
    expect(within(q).getByTestId('d08-hints').querySelectorAll('li')).toHaveLength(2);
    expect(within(q).queryByTestId('d08-hint')).toBeNull();
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = open(section);
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.innerHTML).not.toMatch(/NaN|undefined|Infinity/);
  });
});
