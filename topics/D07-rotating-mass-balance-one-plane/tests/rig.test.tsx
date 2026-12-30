// @vitest-environment jsdom
// The screens of D07: the three activities, the case opened from a solved problem, the drawing kit and its marking, and each section drawing
// itself. Forces and angles are those of the manuscript; the numbers themselves are checked against the reference in the other test files.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import { resetDrawings } from '../Kit';
import Lab from '../Lab';
import { viewPoint } from '../Rig';

afterEach(() => { cleanup(); resetGearProblems(); resetDrawings(); vi.unstubAllGlobals(); });
type Section = 'intro' | 'concepts' | 'experiment' | 'solve' | 'assessment' | 'summary';
const open = (section: Section, search = '') => render(createElement(MemoryRouter, { initialEntries: ['/lab/D07/' + section + search] }, createElement(Lab, { section })));
const click = (id: string, inside: HTMLElement = document.body) => fireEvent.click(within(inside).getByTestId(id));
const pick = (group: string, option: string) => fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('radio', { name: option }));
const says = () => screen.getByTestId('d07-says').textContent;
const discName = () => screen.getByTestId('d07-disc').getAttribute('aria-label');
const slider = () => screen.getByTestId('d07-angle') as HTMLInputElement;
const commitAt = (deg: number) => { fireEvent.change(slider(), { target: { value: String(deg) } }); fireEvent.pointerUp(slider()); };
const reducedMotion = () => vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), addEventListener() {}, removeEventListener() {} }));

describe('activity 1, spin it', () => {
  it('starts paused with an empty arrow diagram and says nothing until the disc is run', () => {
    open('experiment');
    expect(discName()).toBe('Disc turned 0°. The 0.20 kg mass is on the right. The two bearings together are pushed 268 N toward 32°.');
    expect(screen.getByTestId('d07-phasor').querySelector('[data-arrow]')).toBeNull();
    expect(says()).toBe('');
    expect(screen.getByTestId('d07-badge').textContent).toBe('Shown slowed: the real disc turns at 1200 rev/min.');
    click('d07-play');
    expect(says()).toBe('At 1200 rev/min the two bearings together feel 268 N, turning with the disc.');
    expect(screen.getByTestId('d07-phasor').querySelectorAll('[data-arrow]')).toHaveLength(3);
    expect(screen.getByTestId('d07-play').textContent).toBe('Pause');
    expect(screen.queryByTestId('d07-done')).toBeNull();
  });
  it('compares a second speed with the first and then counts the activity as explored', () => {
    open('experiment');
    click('d07-play');
    pick('Speed (rev/min)', '2400');
    expect(screen.getByTestId('d07-play').textContent).toBe('Play');
    click('d07-play');
    expect(says()).toBe('At 2400 rev/min the two bearings together feel 1070 N: twice the speed gives four times the force.');
    expect(screen.getByTestId('d07-before').textContent).toBe('Speed changed from 1200 to 2400 rev/min. Before: 268 N at 1200 rev/min.');
    expect(screen.getByTestId('d07-done').textContent).toContain('square of the speed');
    click('d07-reset');
    expect([says(), screen.queryByTestId('d07-done')]).toEqual(['', null]);
  });
  it('turns the disc to a typed rotor angle and in steps of 5 degrees', () => {
    open('experiment');
    fireEvent.change(screen.getByTestId('d07-rotor').querySelector('input[type=text]')!, { target: { value: '90' } });
    expect(discName()).toBe('Disc turned 90°. The 0.20 kg mass is at the top. The two bearings together are pushed 268 N toward 122°.');
    click('d07-forward');
    expect(screen.getByTestId('d07-disc').getAttribute('data-phi')).toBe('95.00');
  });
});

describe('activity 2, place the balance mass', () => {
  const toSecond = () => { open('experiment'); click('d07-next'); };
  it('says what is left after each committed angle, and closes only at 212 degrees', () => {
    toSecond();
    expect(says()).toBe('');
    expect(discName()).toContain('The 0.106 kg balance mass is on the right. The two bearings together are pushed 516 N');
    expect(screen.getByTestId('d07-phasor').querySelector('[data-total]')).toBeNull();
    fireEvent.change(slider(), { target: { value: '180' } });
    expect(says()).toBe(''); // a drag is not committed until it is released
    fireEvent.pointerUp(slider());
    expect(says()).toBe('The two bearings together still feel 148 N: 55.1 % of the shake is left.');
    commitAt(212);
    expect(says()).toBe('The two bearings together still feel 0.0714 N: 0.0266 % of the shake is left. The arrows close.');
    expect(screen.getByTestId('d07-phasor').querySelector('[data-closed]')!.textContent).toBe('closed');
    expect(screen.getByTestId('d07-done').textContent).toContain('opposite the unbalance');
    click('d07-undo');
    expect(slider().value).toBe('180');
    expect(says()).toContain('148 N');
  });
  it('moves by 1 degree with an arrow key and 10 with Shift, wrapping round the rim', () => {
    toSecond();
    fireEvent.keyDown(slider(), { key: 'ArrowLeft', shiftKey: true });
    expect(slider().value).toBe('350');
    fireEvent.keyDown(slider(), { key: 'ArrowRight' });
    expect(slider().value).toBe('351');
    expect(says()).toBe('');
    fireEvent.keyUp(slider(), { key: 'ArrowRight' });
    expect(says()).toContain('The two bearings together still feel');
    expect(slider().getAttribute('aria-valuetext')).toBe('351 degrees');
  });
  it('counts as explored after five committed angles', () => {
    toSecond();
    for (const a of [10, 20, 30, 40]) commitAt(a);
    expect(screen.queryByTestId('d07-done')).toBeNull();
    commitAt(50);
    expect(screen.getByTestId('d07-done')).toBeTruthy();
  });
});

describe('activity 3, the knife edges', () => {
  it('rests the disc with its heavy side down, and leaves the balanced disc where it is', () => {
    reducedMotion();
    open('experiment');
    fireEvent.click(screen.getByRole('button', { name: '3. Rest it on knife edges' }));
    expect(says()).toBe('');
    click('d07-release');
    expect(says()).toBe('The disc turns clockwise by 122° until its heavy side, the 32° line, is at the bottom.');
    expect(screen.getByTestId('d07-knife').getAttribute('data-phi')).toBe('238.02');
    expect(screen.getByText('Before')).toBeTruthy(); // with reduced motion: before and after, no turning
    expect(screen.queryByTestId('d07-done')).toBeNull();
    pick('The disc', 'With balance mass');
    expect(says()).toBe('');
    click('d07-release');
    expect(says()).toBe('The disc stays where it is put.');
    expect(screen.getByTestId('d07-done').textContent).toContain('gravity cannot turn it');
  });
  it('with reduced motion offers no Play in the second activity and no turning in the first', () => {
    reducedMotion();
    open('experiment');
    expect(screen.getByTestId('d07-play').textContent).toBe('Run');
    click('d07-play');
    expect(screen.getByTestId('d07-play').textContent).toBe('Run');
    expect(says()).toContain('268 N');
    click('d07-next');
    expect(screen.queryByTestId('d07-play')).toBeNull();
  });
});

describe('a case opened from a solved problem', () => {
  it('runs the four masses at their own speed and at another', () => {
    open('experiment', '?case=P001');
    expect(screen.getByTestId('d07-case').textContent).toContain('Four masses, by parts');
    expect(screen.queryByRole('navigation', { name: 'Activities' })).toBeNull();
    // It opens before the action: the forces at every speed would answer the guess of the topic's disc, so they wait for two runs.
    expect(screen.queryByTestId('d07-forces')).toBeNull();
    click('d07-play');
    expect(says()).toBe('At 450 rev/min the two bearings together feel 138 N, turning with the disc.');
    expect(screen.queryByTestId('d07-forces')).toBeNull();
    expect(screen.getByTestId('d07-phasor').querySelectorAll('[data-arrow]')).toHaveLength(4);
    pick('Speed (rev/min)', '600');
    click('d07-play');
    expect(says()).toContain('At 600 rev/min');
    expect(screen.getByTestId('d07-forces').textContent).toContain('138 N at 450 rev/min');
  });
  const card = () => screen.getByTestId('gear-D07-P005');
  const tryWith = (values: readonly string[]) => {
    values.forEach((v, i) => fireEvent.change(card().querySelectorAll('.gear-field input[type=text]')[i]!, { target: { value: v } }));
    click('gear-check', card());
  };
  it('is reached from worked example 1 at once, and from practice problem 1 only after a right answer', async () => {
    open('solve');
    expect(screen.getByTestId('d07-open-P001').getAttribute('href')).toBe('/lab/D07/experiment?case=P001');
    expect(screen.queryByTestId('d07-open-P005')).toBeNull();
    tryWith(['1', '1', '1', '1', '1']);
    expect(within(card()).getByTestId('gear-result').textContent).not.toContain('Right.');
    expect(screen.queryByTestId('d07-open-P005')).toBeNull(); // a wrong answer opens nothing
    tryWith(['21.5', '246.8', '191', '0.119', '66.8']);
    await vi.waitFor(() => expect(screen.getByTestId('d07-open-P005').getAttribute('href')).toBe('/lab/D07/experiment?case=P005'));
  });
  it('is reached from practice problem 1 once its solution is shown', async () => {
    open('solve');
    tryWith(['1', '1', '1', '1', '1']);
    expect(screen.queryByTestId('d07-open-P005')).toBeNull();
    click('gear-solution-button', card());
    await vi.waitFor(() => expect(screen.getByTestId('d07-open-P005')).toBeTruthy());
  });
  it('offers only the speeds at which the force arrow stays on the drawing', () => {
    const speeds = () => within(screen.getByRole('group', { name: 'Speed (rev/min)' })).getAllByRole('radio').map((r) => (r as HTMLInputElement).value);
    open('experiment', '?case=P001'); // 3920 N at 2400 rev/min would reach far above the disc
    expect(speeds()).toEqual(['450', '600', '1200']);
    cleanup();
    open('experiment', '?case=P005');
    expect(speeds()).toEqual(['900', '600', '1200', '2400']);
    expect(screen.getByTestId('d07-case').textContent).toContain('Practice 1: ');
  });
});

describe('what answers a guess', () => {
  const guess = (option: string) => fireEvent.click(within(screen.getByRole('group', { name: /^My guess/ })).getByRole('radio', { name: option }));
  const more = (id: string) => screen.queryAllByTestId(id).map((e) => e.textContent);
  const step = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
  it('has its guess above the stage', () => {
    open('experiment');
    const set = screen.getByRole('group', { name: /^My guess/ });
    expect(set.compareDocumentPosition(screen.getByTestId('d07-disc')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it('in the first activity waits for the guess or for a second speed', () => {
    open('experiment');
    expect(more('d07-forces')).toEqual([]);
    click('d07-play');
    expect(more('d07-forces')).toEqual([]); // one speed does not say what doubling does
    pick('Speed (rev/min)', '2400');
    click('d07-play');
    expect(more('d07-forces')).toEqual(['The force at each speed: 67.1 N at 600 rev/min; 268 N at 1200 rev/min; 1070 N at 2400 rev/min.']);
    click('d07-reset');
    expect(more('d07-forces')).toEqual([]);
    guess('the same');
    expect(more('d07-forces')).toHaveLength(1);
  });
  it('in the second activity waits for the guess or for a placed mass', () => {
    open('experiment');
    step('2. Place the balance mass');
    const numbers = () => screen.getByTestId('d07-experiment').querySelector('dl')!.textContent!;
    expect([more('d07-exact'), more('d07-near')]).toEqual([[], []]);
    expect(numbers()).not.toContain('32.0°');
    expect(screen.queryByText(/Why not opposite the heaviest mass/)).toBeNull();
    commitAt(10);
    expect(more('d07-exact')[0]).toContain('at 212.0°');
    expect(numbers()).toContain('U of the three masses, without the balance mass17.0 kg·mm at 32.0°');
    click('d07-reset');
    expect(more('d07-exact')).toEqual([]);
    guess('somewhere else');
    expect(more('d07-near')).toHaveLength(1);
    expect(screen.getByText('The three masses, without the balance mass').tagName).toBe('CAPTION');
  });
  it('in the third activity waits for the guess or for a release, and then speaks of the disc on the knife edges', () => {
    reducedMotion();
    open('experiment');
    step('3. Rest it on knife edges');
    expect(more('d07-moment')).toEqual([]);
    expect(screen.queryByText(/Static balance means/)).toBeNull();
    expect(screen.queryByText('Why?')).toBeNull();
    click('d07-release');
    expect(more('d07-moment')).toEqual(['Turning moment at release: 0.141 N·m clockwise.', 'Largest turning moment: 0.167 N·m.']);
    pick('The disc', 'With balance mass');
    expect(more('d07-moment')).toEqual(['Turning moment at release: 0 N·m.', 'Largest turning moment: 0 N·m.']);
    click('d07-reset');
    expect(more('d07-moment')).toEqual([]);
    guess('stop anywhere');
    expect(more('d07-moment')).toHaveLength(2);
    expect(screen.getByText('Why?')).toBeTruthy();
  });
});

describe('the drawing kit', () => {
  const card = (id: string) => screen.getByTestId('gear-' + id);
  const arrow = (q: HTMLElement, angle: number, length: number) => {
    fireEvent.change(within(q).getByTestId('d07-draw-angle'), { target: { value: String(angle) } });
    fireEvent.change(within(q).getByTestId('d07-draw-length'), { target: { value: String(length) } });
    click('d07-place', q);
  };
  const tool = (q: HTMLElement, name: string) => fireEvent.click(within(within(q).getByRole('group', { name: 'Tools' })).getByRole('button', { name }));
  const answer = (q: HTMLElement, values: readonly string[]) => {
    values.forEach((v, i) => fireEvent.change(q.querySelectorAll('.gear-field input[type=text]')[i]!, { target: { value: v } }));
    click('gear-check', q);
    return within(q).getByTestId('gear-result').textContent!;
  };
  const draw = (q: HTMLElement) => { for (const [a, l] of [[40, 80], [130, 72], [215, 70]] as const) arrow(q, a, l); tool(q, 'Closing side'); click('d07-close', q); };

  it('does not mark a reading before there is a drawing', () => {
    open('assessment');
    const q = card('D07-P102');
    expect(answer(q, ['78.8', '122.5'])).toContain('Check your drawing first. Draw the polygon in the drawing kit first.');
  });
  it('marks the reading against the side the learner drew', () => {
    open('assessment');
    const q = card('D07-P102');
    draw(q);
    click('d07-kit-check', q);
    expect(within(q).getByTestId('d07-kit-result').textContent).toContain('Your arrows and closing side are right.');
    expect(within(q).getByTestId('d07-kit-result').textContent).not.toContain('exact unbalance'); // a question keeps it for the right answer
    tool(q, 'Measure');
    expect(within(q).getByTestId('d07-measure').textContent).toBe('Closing side: length 78.8 units, direction 122.5°.');
    const wrong = answer(q, ['80.3', '122.5']);
    expect(wrong).toContain('It does not match your closing side. Read its length with the Measure tool');
    expect(wrong).not.toContain('78.8'); // a reply does not print the reading it marks
    const right = answer(q, ['78.5', '122']);
    expect(right).toContain('Right.');
    expect(right).toContain('Your polygon gives 78.8 kg·mm at 122.5°. The exact unbalance is 78.8 kg·mm at 122.5°.');
    expect(screen.getByTestId('gear-count').textContent).toBe('1 of 8 right so far');
  });
  it('names the first arrow that is off and gives three rungs of help', () => {
    open('assessment');
    const q = card('D07-P102');
    for (const [a, l] of [[40, 80], [130, 72], [145, 70]] as const) arrow(q, a, l);
    click('d07-kit-check', q);
    expect(within(q).getByTestId('d07-kit-result').textContent).toBe('215° is measured counter-clockwise from the 0° line; 145° is measured the other way.');
    expect(q.querySelector('[data-faint]')).toBeNull();
    click('d07-kit-hint', q);
    expect(within(q).getByTestId('d07-rungs').textContent).toBe('Arrow 3 is the 0.50 kg mass: 70 kg·mm, so 70 units at 215°.');
    click('d07-kit-hint', q);
    expect(q.querySelector('[data-highlight]')).not.toBeNull();
    expect(within(q).getByRole('button', { name: 'Arrow' }).getAttribute('data-hint')).toBe('true');
    click('d07-kit-hint', q);
    expect(q.querySelector('[data-faint]')).not.toBeNull();
    expect(within(q).getByTestId('d07-rungs').querySelectorAll('li')).toHaveLength(3);
  });
  it('can be edited in the list, undone, redone and cleared', () => {
    open('assessment');
    const q = card('D07-P102'), arrows = () => q.querySelectorAll('[data-testid=d07-surface] [data-arrow=mass]').length;
    arrow(q, 40, 80);
    arrow(q, 130, 60);
    const length = within(q).getAllByLabelText('Length (units)', { selector: '.d07-row input' })[1]!;
    fireEvent.change(length, { target: { value: '72' } });
    fireEvent.blur(length);
    expect(q.querySelector('.d07-list')!.textContent).toContain('Arrow 2, from (61.3, 51.4)');
    expect((length as HTMLInputElement).value).toBe('72');
    click('d07-kit-undo', q);
    expect(arrows()).toBe(2);
    click('d07-kit-undo', q);
    expect(arrows()).toBe(1);
    click('d07-kit-redo', q);
    expect(arrows()).toBe(2);
    click('d07-clear', q);
    expect(arrows()).toBe(2);
    click('d07-clear-yes', q);
    expect(arrows()).toBe(0);
  });
  it('places an arrow from the keyboard on the surface', () => {
    open('assessment');
    const q = card('D07-P102'), surface = within(q).getByTestId('d07-surface');
    for (let i = 0; i < 4; i++) fireEvent.keyDown(surface, { key: 'ArrowLeft', shiftKey: true });
    for (let i = 0; i < 16; i++) fireEvent.keyDown(surface, { key: 'ArrowUp', shiftKey: true });
    fireEvent.keyDown(surface, { key: 'Enter' });
    expect(q.querySelector('.d07-list')!.textContent).toContain('Arrow 1, from (0.0, 0.0)');
    expect((q.querySelector('.d07-row input') as HTMLInputElement).value).toBe('40');
  });
  it('shows the exact value of the practice drawing after Check, and marks the balance from it', () => {
    open('solve');
    const q = card('D07-P006');
    for (const [a, l] of [[300, 56], [10, 60], [100, 60]] as const) arrow(q, a, l);
    tool(q, 'Closing side');
    click('d07-close', q);
    click('d07-kit-check', q);
    expect(within(q).getByTestId('d07-kit-result').textContent).toContain('The exact unbalance is 119 kg·mm at 15.3°.');
    expect(answer(q, ['119.2', '15.3', '1.19', '195.3'])).toContain('Right.');
  });
  it('keeps the exact value of the practice drawing back while the drawing is wrong', () => {
    open('solve');
    const q = card('D07-P006');
    for (const [a, l] of [[300, 56], [10, 60], [280, 60]] as const) arrow(q, a, l);
    tool(q, 'Closing side');
    click('d07-close', q);
    click('d07-kit-check', q);
    const result = within(q).getByTestId('d07-kit-result').textContent;
    expect(result).toBe('Arrow 3 should be 60 units at 100°; yours is 60.0 units at 280.0°.');
    expect(result).not.toContain('119');
  });
  it('lists the marked points of the force graph in a table', () => {
    open('solve');
    const rows = [...card('D07-P004').querySelectorAll('.plot-values tbody tr')].map((r) => [...r.children].map((c) => c.textContent));
    expect(rows).toEqual([['600', '20.0'], ['900', '45.0'], ['1500', '125'], ['1800', '180']]);
  });
  it('draws worked problem 2 one step at a time', async () => {
    open('solve');
    const q = card('D07-P002'), drawing = () => within(q).getByTestId('d07-worked-drawing').getAttribute('data-arrows');
    expect(drawing()).toBe('0');
    for (let i = 0; i < 3; i++) click('gear-step', q);
    await vi.waitFor(() => expect(drawing()).toBe('1'));
    for (let i = 0; i < 3; i++) click('gear-step', q);
    await vi.waitFor(() => expect(q.querySelector('[data-arrow=closing]')).not.toBeNull());
    expect(drawing()).toBe('3');
  });
});

describe('hints', () => {
  it('opens them one at a time, and the card offers no second hint button', () => {
    open('solve');
    const q = screen.getByTestId('gear-D07-P005');
    expect(within(q).queryByTestId('gear-hint-button')).toBeNull();
    click('d07-hint', q);
    expect(within(q).getByTestId('d07-hints').querySelectorAll('li')).toHaveLength(1);
    click('d07-hint', q);
    expect(within(q).getByTestId('d07-hints').querySelectorAll('li')).toHaveLength(2);
    expect(within(q).queryByTestId('d07-hint')).toBeNull();
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = open(section);
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.innerHTML).not.toMatch(/NaN|undefined|Infinity/);
  });
});

describe('the Concepts page', () => {
  it('has the words first and each prediction prompt directly under its heading, before what answers it', () => {
    const { container } = open('concepts');
    const panels = [...container.querySelectorAll('[data-testid=gear-concepts] > section')];
    expect(panels[0]!.querySelector('h2')!.textContent).toBe('Words and symbols');
    const ideas = [...container.querySelectorAll('[data-concept]')];
    expect(ideas.map((c) => c.getAttribute('data-concept'))).toEqual(['pull', 'arrows', 'unbalance', 'balance', 'knife', 'planes']);
    for (const idea of ideas.slice(0, 5)) {
      const under = idea.querySelector('h2')!.nextElementSibling!;
      expect(under.getAttribute('data-predict')).toBe('true');
      expect(under.querySelector('.gear-tag')!.textContent).toBe('Predict first');
      expect(under.querySelector('[data-testid=gear-quick-reply]')!.textContent).toBe('');
      expect(idea.querySelectorAll('[data-testid=gear-quick]')).toHaveLength(1);
    }
    // The sixth idea has no prompt in the specification: its question stays a check after the figure.
    expect(ideas[5]!.querySelector('[data-predict]')).toBeNull();
    expect(ideas[5]!.querySelector('.gear-tag')!.textContent).toBe('Quick check');
    fireEvent.click(within(ideas[3] as HTMLElement).getByRole('radio', { name: 'Somewhere else.' }));
    expect(within(ideas[3] as HTMLElement).getByTestId('gear-quick-reply').textContent).toContain('Right.');
  });
});

describe('a pointer on a drawing', () => {
  it('starts no text selection, and leaves the focus on the drawing', () => {
    open('solve');
    const surface = within(screen.getByTestId('gear-D07-P006')).getByTestId('d07-surface');
    expect(fireEvent.pointerDown(surface)).toBe(false); // false: the default action was stopped
    expect(document.activeElement).toBe(surface);
  });
  it('is placed in the viewBox from inside the border of the drawing, not from its bounding box', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    for (const side of ['left', 'top', 'right', 'bottom']) { svg.style.setProperty(`border-${side}-width`, '1px'); svg.style.setProperty(`border-${side}-style`, 'solid'); }
    svg.getBoundingClientRect = () => ({ left: 100, top: 50, width: 242, height: 242 }) as DOMRect;
    document.body.append(svg);
    // 240 pixels inside the border for 240 units: the unit point (-120, -120) is one pixel in from the corner of the box.
    expect(viewPoint(svg, 101, 51, [-120, -120, 240, 240])).toEqual([-120, -120]);
    expect(viewPoint(svg, 341, 291, [-120, -120, 240, 240])).toEqual([120, 120]);
    expect(viewPoint(svg, 311, 81, [-120, -120, 240, 240])).toEqual([90, -90]);
    svg.remove();
  });
});

