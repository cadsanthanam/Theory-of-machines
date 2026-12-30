// @vitest-environment jsdom
// The engine drawing's labels on a phone and on a wide stage, the two plots over one angle axis, the steps of the three activities and of
// Explore, the hints and the marker of the questions, and each section of the lesson drawing itself. Expected numbers come from draft/fixtures.json.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import { DEG } from '../../../src/shared/learning/authoring';
import file from '../draft/fixtures.json';
import Lab from '../Lab';
import { resetLedgerSheets } from '../LedgerSheet';
import { AlignedPlots } from '../Plots';
import { EngineDrawing } from '../Rig';
import { TryEnergy } from '../TryEnergy';
import { ACTIVITIES } from '../lesson';
import { observation, sig, signed } from '../view';

afterEach(() => { cleanup(); resetGearProblems(); resetLedgerSheets(); vi.unstubAllGlobals(); });
type Fixture = { id: string; expected: Record<string, { value: unknown }> };
const expected = (id: string) => (file.fixtures as unknown as Fixture[]).find((c) => c.id === 'D02-' + id)!.expected;
const value = <T = number,>(id: string, key: string) => expected(id)[key]!.value as T;
const swing = (id: string) => sig(value(id, 'fluctuationOfEnergyJ'));

describe('labels of the engine drawing', () => {
  for (const px of [270, 330, 560]) it(`stay inside the stage and apart at ${px} px`, () => {
    for (let deg = 0; deg < 360; deg += 15) {
      const { container } = render(<EngineDrawing thetaDeg={deg} label="The engine" />);
      const svg = container.querySelector('svg')!, [x0, y0, w, h] = svg.getAttribute('viewBox')!.split(' ').map(Number) as [number, number, number, number];
      // jsdom measures nothing: the drawing keeps its first scale of 700 px, so the boxes are worked out for the width asked about.
      const u = w / px;
      const boxes = [...svg.querySelectorAll('text')].map((t) => {
        const x = Number(t.getAttribute('x')), y = Number(t.getAttribute('y')) - 4.5 * (w / 700);
        return { name: t.textContent!, x0: x - 5 * u, x1: x + 5 * u, y0: y - 8 * u, y1: y + 8 * u };
      });
      expect(boxes.map((b) => b.name)).toEqual(['O', 'A', 'B']);
      for (const b of boxes) { expect(b.x0, `${b.name} at ${deg}°`).toBeGreaterThanOrEqual(x0); expect(b.x1, `${b.name} at ${deg}°`).toBeLessThanOrEqual(x0 + w); expect(b.y0, `${b.name} at ${deg}°`).toBeGreaterThanOrEqual(y0); expect(b.y1, `${b.name} at ${deg}°`).toBeLessThanOrEqual(y0 + h); }
      boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => expect(a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1, `${a.name} on ${b.name} at ${deg}°`).toBe(false)));
      cleanup();
    }
  });
});

describe('plots over one angle axis', () => {
  it('moves in the plot with the shorter tick labels, so that both axes start at the same place', () => {
    const { container } = render(<AlignedPlots plots={[{ key: 'a', y: { min: 0, max: 2000 }, height: 230, node: 'torque' }, { key: 'b', y: { min: -15, max: 500 }, height: 230, node: 'energy' }]} />);
    const pads = [...container.querySelectorAll<HTMLElement>('.d02-stack > div')].map((d) => parseFloat(d.style.paddingLeft));
    expect(pads).toEqual([0, expect.closeTo(7.4, 6)]);
  });
});

const open = () => render(createElement(MemoryRouter, null, createElement(TryEnergy)));
const says = () => screen.getByTestId('d02-says').textContent;
const box = (id: string) => screen.getByTestId(id).querySelector('input[type=text]') as HTMLInputElement;
const type = (id: string, v: string) => fireEvent.change(box(id), { target: { value: v } });
const readout = (id = 'd02-readouts') => [...screen.getByTestId(id).querySelectorAll('dd')].map((dd) => dd.textContent);
const more = () => { const d = document.querySelector('.d02-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };
const nav = (name: string) => fireEvent.click(within(screen.getByRole('navigation', { name: 'Activities' })).getByRole('button', { name }));
const toActivity = (n: 1 | 2 | 3) => nav(`${n}. ${ACTIVITIES[n].title}`);
const series = (id: string) => [...screen.getByTestId(id).querySelectorAll('[data-series]')].map((g) => g.getAttribute('data-series'));

describe('the activities', () => {
  it('starts at 0° with the stored energy hidden until an unmarked guess', () => {
    open();
    expect(screen.getByTestId('d02-experiment').getAttribute('data-angle')).toBe('0');
    expect(readout()).toEqual(['6283 J', '1000 N·m', `${swing('F1')} J`, '0.06756']);
    expect(readout('d02-cursor')).toEqual(['0°', '850.0 N·m', '1000 N·m']);
    expect(screen.queryByTestId('d02-energy')).toBeNull();
    expect(screen.getByTestId('d02-hidden')).toBeTruthy();
    type('d02-thetaDeg', '45');
    expect(says()).toContain('Guess, or move the cursor to 90° or beyond');
    fireEvent.click(screen.getByRole('radio', { name: 'At 90°' }));
    expect(document.body.textContent).not.toMatch(/Right\.|Not quite|correct answer/);
    expect(says()).toBe(observation(1));
    expect(readout('d02-cursor')).toEqual(['45°', '1550 N·m', '1000 N·m', '+200.0 J']);
    expect(screen.getByTestId('d02-energy').querySelector('[data-cursor]')!.getAttribute('data-cursor')).toBe('45');
    expect(series('d02-torque')).toEqual(['Engine torque']);
    more();
    expect(screen.getByTestId('d02-crossings').querySelectorAll('tbody tr')).toHaveLength(4);
    expect(screen.getByTestId('d02-table').querySelectorAll('tbody tr')).toHaveLength(365);
    fireEvent.click(screen.getByTestId('d02-reset'));
    expect(screen.queryByTestId('d02-energy')).toBeNull();
    expect(says()).toBe('');
  });
  // What answers a guess: absent on entry, there after a guess, and there after the action alone.
  const answers = () => ({ said: says(), why: screen.queryByText('Why?'), crossings: screen.queryByTestId('d02-crossings') });
  it('holds what answers the first guess until the learner has guessed or has taken the cursor past the asked angles', () => {
    open();
    more();
    expect(answers()).toEqual({ said: '', why: null, crossings: null });
    expect(screen.queryByTestId('d02-energy')).toBeNull();
    expect(document.body.textContent).not.toMatch(/still rising|passed its peak|Highs:|energy taken in|energy given back/);
    fireEvent.click(screen.getByRole('radio', { name: 'At 45°' }));
    expect(screen.getByTestId('d02-energy')).toBeTruthy();
    expect(document.body.textContent).toContain('energy taken in');
    expect(answers().why).not.toBeNull();
    expect(document.body.textContent).toContain('Highs:');
    fireEvent.click(screen.getByTestId('d02-reset'));
    expect(screen.queryByTestId('d02-energy')).toBeNull();
    type('d02-thetaDeg', '89');
    expect(screen.queryByTestId('d02-energy')).toBeNull();
    type('d02-thetaDeg', '90');
    expect(screen.getByTestId('d02-energy')).toBeTruthy();
    expect(says()).toBe(observation(1));
    expect(answers().why).not.toBeNull();
    // Going back does not hide what has been seen.
    type('d02-thetaDeg', '10');
    expect(says()).toBe(observation(1));
    expect(screen.getByRole('radio', { name: 'At 45°' })).toHaveProperty('checked', false);
  });
  it('holds what answers the second guess until a guess or a changed term', () => {
    open();
    toActivity(2);
    more();
    expect(answers().why).toBeNull();
    expect(document.body.textContent).not.toMatch(/gives as much as it takes|high point also moves|swing grows/);
    // A guess alone brings the reasons, and the sentence about what is seen waits for the first action.
    fireEvent.click(screen.getByRole('radio', { name: 'Both change' }));
    expect(answers().why).not.toBeNull();
    expect(says()).toBe('');
    fireEvent.click(screen.getByTestId('d02-reset'));
    expect(answers().why).toBeNull();
    // An entry the model refuses changes no term.
    type('d02-sin2Nm', '700');
    expect(says()).toBe('');
    expect(answers().why).toBeNull();
    type('d02-sin2Nm', '600');
    expect(says()).toBe(observation(2));
    expect(answers().why).not.toBeNull();
  });
  it('holds the reasons of the third activity until a guess or the last area', () => {
    open();
    toActivity(3);
    more();
    expect(answers().why).toBeNull();
    for (let i = 0; i < 6; i++) fireEvent.click(screen.getByTestId('d02-add'));
    expect(answers().why).not.toBeNull();
    // The engine rig is named once under More.
    expect(document.querySelector('.d02-more')!.textContent!.match(/swings by/g)).toHaveLength(1);
  });
  it('takes the guess and the instruction of the last step into Explore, by either button', () => {
    for (const button of ['d02-to-explore', 'd02-next']) {
      open();
      toActivity(3);
      for (let i = 0; i < 6; i++) fireEvent.click(screen.getByTestId('d02-add'));
      fireEvent.click(screen.getByRole('radio', { name: 'No, it cannot' }));
      fireEvent.click(screen.getByTestId(button));
      expect(screen.getByTestId('d02-instruction').textContent).toBe(ACTIVITIES[3].then!.act);
      expect(screen.getByRole('radio', { name: 'No, it cannot' })).toHaveProperty('checked', true);
      // Reset this starts the step again: the instruction stays and the guess is cleared.
      type('d02-loadNm', '1600');
      fireEvent.click(screen.getByTestId('d02-reset'));
      expect(screen.getByTestId('d02-instruction').textContent).toBe(ACTIVITIES[3].then!.act);
      expect(screen.getByRole('radio', { name: 'No, it cannot' })).toHaveProperty('checked', false);
      cleanup();
    }
    open();
    nav('Explore');
    expect(screen.queryByRole('radio', { name: 'No, it cannot' })).toBeNull();
    expect(screen.getByTestId('d02-instruction').textContent).toContain('Choose a curve');
  });
  it('makes the swing bigger one term at a time and keeps a run to compare', () => {
    open();
    fireEvent.click(screen.getByTestId('d02-next'));
    expect(screen.getByTestId('d02-energy')).toBeTruthy();
    expect(says()).toBe('');
    fireEvent.click(screen.getByTestId('d02-keep'));
    type('d02-sin2Nm', '600');
    expect(readout()[0]).toBe('6283 J');
    expect(readout()[2]).toBe(`${swing('F1b-2')} J`);
    expect(says()).toContain('The work per turn stays 6283 J');
    expect(screen.getByTestId('d02-compare').textContent).toContain('Two-per-turn term: 400 N·m → 600 N·m');
    expect(series('d02-energy').sort()).toEqual(['Kept', 'Now']);
    type('d02-sin2Nm', '700');
    expect(screen.getByTestId('d02-invalid').textContent).toContain('still show the previous values');
    expect(screen.getByText('Use from 0 to 600.')).toBeTruthy();
    expect(readout()[2]).toBe(`${swing('F1b-2')} J`);
    type('d02-sin2Nm', '200');
    expect(screen.queryByTestId('d02-invalid')).toBeNull();
    expect(readout()[2]).toBe(`${swing('F1b-1')} J`);
    fireEvent.click(screen.getByTestId('d02-unkeep'));
    expect(screen.queryByTestId('d02-compare')).toBeNull();
  });
  it('keeps the running total one area at a time and then opens Explore with a load the curve never reaches', () => {
    open();
    toActivity(3);
    expect(readout()).toEqual(['0 of 6', '0 mm²']);
    const totals = value<number[]>('F4', 'runningTotalsMm2');
    for (let i = 1; i <= 6; i++) {
      expect(screen.queryByTestId('d02-then')).toBeNull();
      fireEvent.click(screen.getByTestId('d02-add'));
      expect(readout()[0]).toBe(`${i} of 6`);
      expect(readout()[1]).toContain(String(Math.abs(totals[i]!)));
      expect(screen.getByTestId('d02-totals').querySelectorAll('tbody tr')).toHaveLength(i + 1);
    }
    expect(screen.getByTestId('d02-ledger').querySelectorAll('[data-area]')).toHaveLength(6);
    expect(readout().slice(2)).toEqual(['+330 mm²', '−160 mm²', `${sig(value('F4', 'fluctuationOfEnergyJ'))} J`]);
    expect(says()).toBe(observation(3));
    more();
    expect(document.querySelector('.d02-more [data-figure=engine] [data-piston]')).not.toBeNull();
    fireEvent.click(screen.getByTestId('d02-to-explore'));
    expect(screen.getByTestId('d02-experiment').getAttribute('data-activity')).toBe('explore');
    type('d02-loadNm', '1600');
    expect(screen.getByTestId('d02-state').textContent).toContain('The load takes more work per cycle than the engine gives.');
    expect(says()).toContain(`loses ${sig(Math.abs(value('F7', 'netWorkPerCycleJ')))} J every turn`);
    expect(readout()[2]).toContain('slows down every cycle');
    expect(screen.getByTestId('d02-energy').textContent).toContain('where the turn ends');
    expect(screen.getByTestId('d02-energy').textContent).not.toContain('highest');
    fireEvent.click(screen.getByTestId('d02-load-mean'));
    expect(says()).toBe('');
    expect(readout()[2]).toBe(`${swing('F1')} J`);
  });
  it('explores the straight lines and the engine rig', () => {
    open();
    nav('Explore');
    fireEvent.click(screen.getByRole('radio', { name: 'A curve of straight lines' }));
    expect(readout()[2]).toBe(`${swing('F3')} J`);
    expect(screen.queryByTestId('d02-sin2Nm')).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: 'The engine rig, driven on both strokes' }));
    expect(readout()[2]).toBe(`${swing('F5')} J`);
    type('d02-thetaDeg', '90');
    expect(screen.getByTestId('d02-engine').getAttribute('data-crank-angle')).toBe('90');
    type('d02-loadNm', 'x');
    expect(screen.getByTestId('d02-invalid')).toBeTruthy();
    expect(readout()[2]).toBe(`${swing('F5')} J`);
  });
});

/** A screen narrower than the two columns: only the answer to the width question is needed. */
const narrow = () => vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
/** The order of these parts in the page. */
const inOrder = (...parts: Element[]) => parts.every((p, i) => i === 0 || Boolean(parts[i - 1]!.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING));
const the = (id: string) => screen.getByTestId(id);

describe('the order of the Experiment on a phone', () => {
  it('puts Play, Reset this and Compare under the plots and their handle, before the readouts', () => {
    narrow();
    open();
    expect(inOrder(the('d02-torque'), the('d02-thetaDeg'), the('d02-play'), the('d02-reset'), the('d02-readouts'), the('d02-next'))).toBe(true);
    toActivity(2);
    expect(inOrder(the('d02-energy'), the('d02-cos4Nm'), the('d02-play'), the('d02-keep'), the('d02-readouts'), the('d02-next'))).toBe(true);
    fireEvent.click(the('d02-keep'));
    expect(inOrder(the('d02-keep'), the('d02-unkeep'), the('d02-readouts'))).toBe(true);
    toActivity(3);
    expect(inOrder(the('d02-ledger'), the('d02-add'), the('d02-reset'), the('d02-readouts'), the('d02-next'))).toBe(true);
    expect(screen.queryByTestId('d02-play')).toBeNull();
    expect(screen.getAllByTestId('d02-reset')).toHaveLength(1);
  });
  it('keeps the crank angle, Play and the engine together in Explore, before the other controls', () => {
    narrow();
    open();
    nav('Explore');
    fireEvent.click(screen.getByRole('radio', { name: 'The engine rig, driven on both strokes' }));
    expect(inOrder(the('d02-energy'), the('d02-thetaDeg'), the('d02-play'), the('d02-engine'), screen.getByRole('radio', { name: 'A curve of straight lines' }), the('d02-loadNm'), the('d02-load-mean'), the('d02-readouts'), the('d02-next'))).toBe(true);
    expect(screen.getAllByTestId('d02-thetaDeg')).toHaveLength(1);
    expect(screen.getAllByTestId('d02-engine')).toHaveLength(1);
    type('d02-thetaDeg', '90');
    expect(the('d02-engine').getAttribute('data-crank-angle')).toBe('90');
  });
  it('leaves the wide screen as it was, with the buttons below the readouts', () => {
    open();
    expect(inOrder(the('d02-thetaDeg'), the('d02-readouts'), the('d02-play'), the('d02-next'))).toBe(true);
    nav('Explore');
    expect(inOrder(screen.getByRole('radio', { name: 'A curve of straight lines' }), the('d02-thetaDeg'), the('d02-loadNm'), the('d02-play'))).toBe(true);
  });
});

const lab = (section: 'intro' | 'concepts' | 'experiment' | 'solve' | 'assessment' | 'summary') => render(createElement(MemoryRouter, null, createElement(Lab, { section })));

describe('the hints and the marker of the questions', () => {
  it('offers hints only after a wrong check, one at a time, and then the full solution', async () => {
    lab('assessment');
    const card = screen.getByTestId('gear-D02-P101');
    expect(within(card).queryByTestId('d02-hint')).toBeNull();
    const boxes = card.querySelectorAll('input[type=text]');
    fireEvent.change(boxes[0]!, { target: { value: '1774' } });
    fireEvent.change(boxes[1]!, { target: { value: '450' } });
    fireEvent.click(within(card).getByTestId('gear-check'));
    expect(within(card).getByTestId('gear-result').textContent).toContain('That is half a turn.');
    await waitFor(() => expect(within(card).getByTestId('d02-hint').textContent).toBe('Show a hint'));
    for (let i = 0; i < 3; i++) fireEvent.click(within(card).getByTestId('d02-hint'));
    expect(within(card).getByTestId('d02-full-solution')).toBeTruthy();
  });
  it('shows every worked example and every practice problem, each practice beside the worked example of its method', () => {
    lab('solve');
    const cards = [...document.querySelectorAll('[data-testid^=gear-D02-]')].map((c) => `${c.getAttribute('data-testid')!.slice(9)} ${c.querySelector('h3')!.textContent}`);
    expect(cards).toEqual(['P001 Worked example 1', 'P002 Practice 1', 'P003 Worked example 2', 'P004 Practice 2', 'P005 Worked example 3', 'P006 Practice 3',
      'P007 Worked example 4', 'P008 Practice 4', 'P009 Worked example 5', 'P010 Practice 5', 'P011 Practice 6']);
    expect(screen.getByTestId('d02-extra').textContent).toContain('Practice 6 has no worked example of its own.');
  });
  it('offers hints straight away on a practice problem, without the shared hint button', () => {
    lab('solve');
    const card = screen.getByTestId('gear-D02-P002');
    expect(within(card).queryByTestId('gear-hint-button')).toBeNull();
    fireEvent.click(within(card).getByTestId('d02-hint'));
    expect(within(card).getByTestId('d02-hints').querySelectorAll('li')).toHaveLength(1);
  });
  it('takes the marked angle as the answer', () => {
    lab('assessment');
    const card = screen.getByTestId('gear-D02-P104'), marker = within(card).getByRole('slider', { name: 'Marker: crank angle' });
    fireEvent.change(marker, { target: { value: '169' } });
    expect(card.textContent).toContain('Marker at 169°');
    fireEvent.click(within(card).getByTestId('d02-mark-use'));
    expect((card.querySelector('#D02-P104-angle') as HTMLInputElement).value).toBe('169');
    fireEvent.click(within(card).getByTestId('gear-check'));
    expect(within(card).getByTestId('gear-result').textContent).toContain('Right.');
  });
});

describe('the running total of a printed diagram', () => {
  const sheet = (problem: string) => within(screen.getByTestId(`gear-D02-${problem}`)).getByTestId('d02-sheet');
  const alt = (problem: string) => sheet(problem).querySelector('svg[role=img]')!.getAttribute('aria-label')!;
  const total = (problem: string, i: number) => within(sheet(problem)).getByRole('textbox', { name: `Running total after area ${i}, mm²` }) as HTMLInputElement;
  it('is filled in by the learner: nothing of the model is shown, on entry or after typing', () => {
    for (const [problem, id, section] of [['P008', 'F14', 'solve'], ['P106', 'F20', 'assessment']] as const) {
      lab(section);
      expect(sheet(problem).querySelectorAll('input')).toHaveLength(6);
      expect([...sheet(problem).querySelectorAll('input')].map((x) => x.value)).toEqual(['', '', '', '', '', '']);
      expect(alt(problem)).toContain('No running total has been typed yet.');
      const answers = () => sheet(problem).textContent + alt(problem);
      // Neither the joules in one mm², which is a hint, nor the fluctuation in joules, which is the answer.
      for (const n of [sig(value(id, 'joulesPerMm2'), 5), sig(value(id, 'joulesPerMm2')), sig(value(id, 'fluctuationOfEnergyJ'))]) expect(answers(), `${problem} ${n}`).not.toContain(n);
      expect(sheet(problem).textContent).toContain('rad per degree, in joules');
      fireEvent.change(total(problem, 1), { target: { value: '7' } });
      expect(alt(problem)).toContain('after area 1 +7 mm².');
      expect(alt(problem)).not.toContain('after area 2');
      cleanup();
    }
  });
  it('keeps what was typed for the visit and does not mark it', () => {
    lab('assessment');
    const totals = value<number[]>('F20', 'runningTotalsMm2');
    for (let i = 1; i <= 6; i++) fireEvent.change(total('P106', i), { target: { value: String(totals[i]) } });
    expect(sheet('P106').querySelector('[data-mark]')).toBeNull();
    cleanup();
    lab('assessment');
    expect([...sheet('P106').querySelectorAll('input')].map((x) => Number(x.value))).toEqual(totals.slice(1));
  });
  it('stands only on the problems of a printed diagram, and the worked figure states the joules in one mm²', () => {
    lab('solve');
    expect(screen.getAllByTestId('d02-sheet')).toHaveLength(1);
    expect(screen.getByTestId('gear-D02-P007').querySelector('[data-figure=ledger]')!.textContent).toContain(`rad per degree = ${sig(value('F4', 'joulesPerMm2'), 5)} J`);
    cleanup();
    lab('assessment');
    expect(screen.getAllByTestId('d02-sheet')).toHaveLength(1);
  });
});

describe('the written pages', () => {
  it('draws the Overview figure with no word about where the energy goes, and says where the guess is made', () => {
    lab('intro');
    const figure = document.querySelector('[data-figure=energy-pair]')!;
    expect(figure.textContent).toContain('+ above the load');
    expect(document.body.textContent).not.toMatch(/energy taken in|energy given back|until you have made your guess/);
    expect(figure.textContent).toContain('hidden until your guess in the Experiment');
  });
  it('gives the values at the crossings under the plots of stored energy', () => {
    lab('concepts');
    for (const key of ['pair-crossings', 'pair-bracket']) {
      const rows = [...document.querySelector(`[data-figure=${key}] .plot-values`)!.querySelectorAll('tbody tr')];
      expect(rows.map((r) => r.lastElementChild!.textContent), key).toEqual((expected('F1').energyAtCrossingsJ as unknown as { value: number }[]).map((v) => signed(v.value)));
    }
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = lab(section);
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity|D0\d/);
    for (const el of container.querySelectorAll('[aria-label]')) expect(el.getAttribute('aria-label')).not.toMatch(/NaN|undefined|D0\d/);
    for (const svg of container.querySelectorAll('svg[role=img]')) expect(svg.getAttribute('aria-label')!.length).toBeGreaterThan(30);
  });
  it('draws the two plots of the pair over the same angle axis, with a word at each crossing', () => {
    lab('concepts');
    const figure = document.querySelector('[data-figure=pair-bracket]')!, plots = figure.querySelectorAll('[data-testid], .plot');
    expect(plots).toHaveLength(2);
    expect([...plots[1]!.querySelectorAll('[data-line=x] text')].map((t) => t.textContent)).toEqual(['low', 'high', 'low', 'high']);
    expect(figure.textContent).toContain(`ΔE = ${swing('F1')} J`);
    expect(Number(value<number[]>('F1', 'crossingsRad')[1]!) / DEG).toBeCloseTo(81.116, 3);
  });
});
