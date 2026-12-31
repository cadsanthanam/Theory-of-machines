// @vitest-environment jsdom
// The drawings against the view's layouts, the three activities and each section drawing itself.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import file from '../draft/fixtures.json';
import { afterEach, describe, expect, it } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import Lab from '../Lab';
import { askFor, askedFor } from '../labCase';
import type { BandInput, BlockInput } from '../model';
import { BandDrawing, BlockDrawing } from '../Rig';
import { TryBrake } from '../TryBrake';
import { bandCase, blockCase, blockLayout, dataOf } from '../view';

afterEach(() => { cleanup(); resetGearProblems(); });

describe('the drawings agree with the model', () => {
  it('draws each force of the block brake at the view’s size, and only a marked pull on a problem drawing', () => {
    const input = blockCase() as BlockInput;
    const c = render(createElement(BlockDrawing, { input, label: 'b', forces: 'all', values: true, turning: 'ccw' })).container;
    const shown = [...c.querySelectorAll('[data-force]')].map((g) => [g.getAttribute('data-force'), Number(g.getAttribute('data-newtons'))]);
    expect(shown).toEqual(blockLayout(input).arrows.map((a) => [a.key, a.newtons]));
    expect(c.textContent).toContain('N = 477.9 N');
    cleanup();
    const p = render(createElement(BlockDrawing, { input, label: 'b', forces: 'none', dims: true, turning: 'both' })).container;
    expect(p.querySelector('[data-force]')).toBeNull();
    expect(p.querySelectorAll('[data-turn]')).toHaveLength(2);
    expect(p.textContent).toContain('a = 600 mm');
  });
  it('draws the band thicker at its tight end and says which end that is', () => {
    for (const sense of ['cw', 'ccw'] as const) {
      const c = render(createElement(BandDrawing, { input: bandCase(sense) as BandInput, label: 'b', tensions: true, turning: sense })).container;
      const width = (run: string) => Number(c.querySelector(`[data-run=${run}]`)!.getAttribute('data-width'));
      const tight = dataOf(bandCase(sense)).tightEnd!, slack = tight === 'pin' ? 'lever' : 'pin';
      expect(width(tight)).toBeGreaterThan(width(slack));
      expect(c.querySelector(`[data-label=${tight}]`)!.textContent).toBe('tight');
      expect(c.querySelector(`[data-label=${slack}]`)!.textContent).toBe('slack');
      // both ends stay named with the tensions on (SSOT 4)
      for (const end of ['pin', 'lever']) expect(c.querySelector(`[data-end=${end}]`)!.textContent).toBe(`${end} end`);
      cleanup();
    }
  });
});

const open = () => render(createElement(MemoryRouter, null, createElement(TryBrake)));
const state = () => screen.getByTestId('f07-state').textContent;
const tiles = () => screen.queryByTestId('f07-tiles')?.textContent ?? '';
const slide = (v: number) => fireEvent.change(screen.getByTestId('f07-slider'), { target: { value: String(v) } });
const reverse = () => fireEvent.click(screen.getByTestId('f07-reverse'));
const more = () => { const d = document.querySelector('details.vel-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };
const activity = (name: string) => fireEvent.click(within(screen.getByRole('navigation', { name: 'Activities' })).getByRole('button', { name }));

const tableText = (id: string) => screen.getByTestId(id).textContent!;
const guess = (name: string) => fireEvent.click(screen.getByRole('radio', { name }));
const words = (id: string) => [...screen.getByTestId(id).querySelectorAll('text')].map((t) => t.textContent);
const length = (key: string) => {
  const g = screen.getByTestId('f07-block').querySelector(`[data-force=${key}] line`)!, n = (k: string) => Number(g.getAttribute(k));
  return Math.hypot(n('x2') - n('x1'), n('y2') - n('y1'));
};
const rows = () => [...screen.getByTestId('f07-weights').querySelectorAll('tbody th')].map((t) => t.textContent);

/** The guess is optional. What answers it is never on the screen on entry; it appears after a guess or after the action the guess is about. */
describe('what answers a guess', () => {
  const start = (name?: string) => { open(); if (name) activity(name); more(); };
  const fromEntry = () => fireEvent.click(screen.getByTestId('f07-reset'));
  const pick = (w: string) => fireEvent.click(screen.getByRole('radio', { name: w }));

  it('is asked above the drawing in every activity', () => {
    open();
    for (const [name, drawing] of [['1. Which way does friction push the lever?', 'f07-block'], ['2. Wrap a band', 'f07-band'], ['3. Measure the power', 'f07-rope']] as const) {
      activity(name);
      const question = screen.getByText(/^My guess:/);
      expect(question.compareDocumentPosition(screen.getByTestId(drawing)) & Node.DOCUMENT_POSITION_FOLLOWING, name).toBeTruthy();
      if (drawing === 'f07-rope') expect(screen.queryByTestId('f07-waits')).toBeNull();
      else expect(screen.getByTestId('f07-waits').textContent).toContain('after your guess, or after you reverse the drum');
    }
  });

  it('block brake: absent on entry, present after a guess, present after reversing the drum without one', () => {
    start();
    const absent = () => {
      expect(screen.queryByTestId('f07-tiles')).toBeNull();
      expect(screen.queryByTestId('f07-badge')).toBeNull();
      expect(screen.queryByTestId('f07-table')).toBeNull();
      expect(state()).toBe('');
      expect(screen.getByTestId('f07-block').textContent).not.toMatch(/N·m|\d N/);
      expect(screen.getByTestId('f07-block').getAttribute('aria-label')).not.toMatch(/\d/);
    };
    absent();
    // the push and the friction are drawn at one length, and stay so while only the height is changed
    const before = length('normal');
    slide(2);
    absent();
    expect(length('normal')).toBeCloseTo(before, 6);
    expect(length('frictionOnBlock')).toBeCloseTo(before, 6);
    // a guess
    fromEntry(); more();
    guess('Smaller');
    expect(tableText('f07-table')).toContain('Moment of friction');
    expect(length('frictionOnBlock')).toBeLessThan(length('normal'));
    slide(2);
    expect(tiles()).toContain('Braking torque, counter-clockwise');
    // the action alone
    fromEntry(); more();
    absent();
    reverse();
    expect(screen.getByTestId('f07-badge').textContent).toBe('Friction fights the pull');
    expect(tiles()).toContain('Braking torque, clockwise23.81 N·m');
    expect(tableText('f07-table')).toContain('reversed');
    expect(state()).toContain('26.76 N·m');
    expect(screen.queryByTestId('f07-waits')).toBeNull();
  });

  it('band brake: absent on entry, present after a guess, present after reversing the drum without one', () => {
    start('2. Wrap a band');
    const absent = () => {
      expect(words('f07-band')).toEqual(expect.arrayContaining(['pin end', 'lever end']));
      expect(words('f07-band').join(' ')).not.toMatch(/tight|slack/);
      expect(screen.getByTestId('f07-band').querySelector('[data-marker]')).toBeNull();
      for (const id of ['f07-slider', 'f07-tiles', 'f07-table', 'f07-plot', 'f07-points']) expect(screen.queryByTestId(id), id).toBeNull();
      expect(state()).toBe('');
    };
    const present = () => {
      expect(words('f07-band')).toContain('tight');
      expect(screen.getByTestId('f07-band').querySelector('[data-marker]')).not.toBeNull();
      expect(screen.getByTestId('f07-slider')).toBeTruthy();
      expect(screen.getByTestId('f07-points')).toBeTruthy();
    };
    absent();
    guess('The lever end');
    expect(screen.getByTestId('f07-slider')).toBeTruthy();
    slide(100);
    present();
    expect(tiles()).toContain('Tight tension (pin end)');
    fromEntry(); more();
    absent();
    reverse();
    present();
    expect(tiles()).toContain('Braking torque, clockwise');
    expect(state()).toContain('75.04 N·m');
  });

  it('rope brake: the table of the three weights waits for a guess or another weight', () => {
    start('3. Measure the power');
    const absent = () => {
      expect(tiles()).toContain('35.0 N');
      expect(screen.queryByTestId('f07-weights')).toBeNull();
      expect(screen.getByTestId('f07-experiment').textContent).not.toContain('52.5');
      expect(screen.getByTestId('f07-says').textContent).toBe('');
    };
    absent();
    // the power at the weight on the rope is there once More is opened: it does not answer the guess about a heavier one
    expect(tiles()).toContain('5.83 kW');
    guess('More');
    expect(rows()).toEqual(['200 N', '400 N', '600 N']);
    fromEntry(); more();
    absent();
    pick('600 N');
    expect(tiles()).toContain('52.5 N');
    expect(words('f07-rope')).toContain('S = 52.5 N');
    expect(rows()).toEqual(['200 N', '400 N', '600 N']);
  });
});

describe('the block brake', () => {
  it('shows no numbers on entry', () => {
    open();
    expect(screen.getByTestId('f07-block').textContent).not.toMatch(/\d/);
    expect(screen.queryByTestId('f07-tiles')).toBeNull();
    expect(state()).toBe('');
  });
  it('compares the two directions, then finds the height at which it grips by itself', () => {
    open();
    guess('Smaller');
    reverse();
    expect(state()).toContain('26.76 N·m');
    expect(state()).toContain('23.81 N·m');
    expect(tiles()).toContain('Braking torque, clockwise23.81 N·m');
    reverse();
    slide(5);
    // no force but the pull is given, so the key names no other arrow
    expect(screen.getByTestId('f07-experiment').textContent).toContain('Arrow: F, the pull (solid). The brake grips by itself');
    expect(screen.getByTestId('f07-experiment').textContent).not.toContain('N, the push of the block');
    expect(screen.getByTestId('f07-badge').textContent).toBe('Grips by itself');
    expect(state()).toContain('No pull is needed');
    expect(tiles()).toContain('no value');
  });
  it('lists the moments under More, for the state on the stage', () => {
    open();
    guess('Larger');
    more();
    expect(tableText('f07-table')).toContain('Moment of friction');
    expect(tableText('f07-table')).toContain('(748 W reversed)');
    reverse();
    expect(tableText('f07-table')).toContain('(841 W reversed)');
  });
});

describe('the band brake', () => {
  it('reverses, and reads the tension at the marker', () => {
    open();
    activity('2. Wrap a band');
    guess('The lever end');
    more();
    slide(100);
    expect(state()).toContain('Here the band pulls with 1601 N.');
    expect(tableText('f07-points')).toContain('1601 N');
    reverse();
    expect(screen.getByTestId('f07-value').textContent).toContain('0.00°');
    expect(state()).toContain('only 75.04 N·m');
    expect(tiles()).toContain('Braking torque, clockwise200.3 N·m');
    // the table beside the plot is of the drum as it turns now, with the points the plot draws
    expect(tableText('f07-points')).toContain('224.8 N');
    expect(tableText('f07-points')).not.toContain('1601 N');
    const drawn = screen.getByTestId('f07-plot').querySelector('[data-series] path')!.getAttribute('d')!.split(/[ML]/).filter(Boolean);
    expect(screen.getByTestId('f07-points').querySelectorAll('tbody tr')).toHaveLength(drawn.length);
    expect(drawn).toHaveLength(101);
    expect(tableText('f07-table')).toContain('Moment of the band’s lever end, T b60.00 N·m, counter-clockwise');
  });
});

describe('the rope brake', () => {
  it('shows the readings on entry and the power after a new weight', () => {
    open();
    activity('3. Measure the power');
    expect(tiles()).toContain('35.0 N');
    expect(tiles()).not.toContain('kW');
    guess('More');
    expect(tiles()).not.toContain('kW');
    fireEvent.click(screen.getByRole('radio', { name: '600 N' }));
    expect(tiles()).toContain('8.74 kW');
    expect(screen.getByTestId('f07-says').textContent).toContain('8.75 %');
  });
  it('shows the power once More is opened, for the weight on the rope', () => {
    open();
    activity('3. Measure the power');
    guess('The same');
    more();
    expect(tiles()).toContain('5.83 kW');
    expect(tableText('f07-table')).toContain('222.7 N·m');
    expect(rows()).toHaveLength(3);
    fireEvent.click(screen.getByRole('radio', { name: '200 N' }));
    expect(tableText('f07-table')).toContain('2.91 kW');
  });
  it('opens at the activity a worked example asks for, once', () => {
    askFor('A003');
    open();
    expect(screen.getByTestId('f07-experiment').getAttribute('data-activity')).toBe('A003');
    expect(askedFor()).toBeNull();
  });
});

describe('each section draws itself', () => {
  it('checks the fourth practice problem and shows its solution', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    const card = within(screen.getByTestId('gear-F07-P007')), boxes = screen.getByTestId('gear-F07-P007').querySelectorAll('input[type=text]');
    // the answers of the manuscript (draft/content.md, F07-P007)
    ['321.1', '19.27', '248.2', '14.89', '625', '3.125', '420.0', '25'].forEach((value, i) => fireEvent.change(boxes[i]!, { target: { value } }));
    expect(boxes).toHaveLength(8);
    fireEvent.click(card.getByRole('radio', { name: 'grips by itself' }));
    fireEvent.click(card.getByTestId('gear-check'));
    expect(card.getByTestId('gear-result').textContent).toContain('Right.');
    fireEvent.click(card.getByTestId('gear-solution-button'));
    expect(card.getByTestId('gear-solution').textContent).toContain('N = 7000 N');
  });
  it('asks each question of the Concepts once, and marks the drawing that grips by itself', () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section: 'concepts' })));
    expect(container.textContent).not.toContain('Predict first');
    expect(container.textContent!.split('Where does the drum’s energy go when the brake stops it?')).toHaveLength(2);
    expect(container.querySelector('[data-figure=leverForces]')!.textContent).toContain('Grips by itself');
  });
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
  });
  it('shows all four practice problems above the way on, with drawings, stepped hints and lab links', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    expect(screen.getAllByTestId(/^gear-F07-P00\d$/)).toHaveLength(7);
    expect(within(screen.getByTestId('f07-spare')).getByTestId('gear-F07-P007')).toBeTruthy();
    expect(screen.getAllByTestId('f07-hint')).toHaveLength(8);
    expect(screen.getAllByTestId('f07-lab-link')).toHaveLength(3);
    // one way on, after the fourth practice problem
    const next = screen.getByRole('link', { name: 'Next: Assessment' });
    expect(screen.getByTestId('gear-F07-P007').compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(next.getAttribute('href')).toBe('/lab/F07/assessment');
    for (const id of ['P001', 'P002', 'P003', 'P004', 'P007']) expect(screen.getByTestId('gear-F07-' + id).querySelector('figure svg')).not.toBeNull();
  });
});

describe('the change named, the lever alone and the explored mark', () => {
  const explored = () => screen.queryByTestId('f07-explored');
  const named = (name: string) => within(screen.getByRole('navigation', { name: 'Activities' })).getByRole('button', { name });

  it('names the change beside the two torques only once both have been had', () => {
    open();
    const change = () => screen.queryByTestId('f07-change')?.textContent ?? '';
    expect(change()).toBe('');
    guess('Smaller');
    slide(1);
    slide(2);
    expect(change()).toBe('');
    reverse();
    expect(change()).toBe('With the drum clockwise instead of counter-clockwise, the braking torque is smaller: 19.51 N·m against 35.58 N·m.');
    fireEvent.click(screen.getByTestId('f07-reset'));
    expect(change()).toBe('');
    reverse();
    expect(change()).toContain('23.81 N·m against 26.76 N·m');
  });

  it('marks the three distances of the lever on the stage with letters and no numbers', () => {
    open();
    expect(words('f07-block').filter((t) => ['a', 'b', 'c'].includes(t!))).toEqual(['a', 'b', 'c']);
    expect(screen.getByTestId('f07-block').textContent).not.toMatch(/\d/);
    // the pull has its grip mark
    expect(screen.getByTestId('f07-block').querySelectorAll('[data-grip]')).toHaveLength(1);
  });

  it('draws the pin force pointing as the reference has it, with the drum either way', () => {
    // the reference's pin force on the lever, to the right and up positive: F1 the drum counter-clockwise, F2 clockwise
    const fixtures = file.fixtures as unknown as { id: string; cases?: { expected: { pivotForceN: number[] } }[]; expected?: { pivotForceN: number[] } }[];
    const signs = (id: string) => { const f = fixtures.find((x) => x.id === id)!; return (f.cases ? f.cases[0]!.expected : f.expected!).pivotForceN.map(Math.sign); };
    open();
    more();
    guess('Smaller');
    const drawn = () => {
      const line = screen.getByTestId('f07-free').querySelector('[data-force=pivot] line')!, at = (name: string) => Number(line.getAttribute(name));
      return [Math.sign(at('x2') - at('x1')), Math.sign(at('y1') - at('y2'))];
    };
    expect(drawn()).toEqual(signs('F07-F1'));
    reverse();
    expect(drawn()).toEqual(signs('F07-F2'));
    expect(signs('F07-F1')).not.toEqual(signs('F07-F2'));
  });

  it('draws the lever alone under More, with the pin force, only once the guess is open', () => {
    open();
    more();
    expect(screen.queryByTestId('f07-free')).toBeNull();
    guess('Smaller');
    const keys = () => [...screen.getByTestId('f07-free').querySelectorAll('[data-force]')].map((g) => g.getAttribute('data-force'));
    expect(keys()).toEqual(['pull', 'normal', 'frictionOnBlock', 'pivot']);
    expect(screen.getByTestId('f07-free').getAttribute('aria-label')).toContain('pivot pin pushes the lever down and to the right');
    slide(5);
    expect(keys()).toEqual(['pull']);
  });

  it('A001 is explored after both directions at one height and the 700 mm height; reset takes the mark away', () => {
    open();
    reverse();
    expect(explored()).toBeNull();
    slide(5);
    expect(explored()!.textContent).toBe('You have explored this activity.');
    // the mark stays on the activity while the learner is in another
    activity('2. Wrap a band');
    expect(explored()).toBeNull();
    activity('1. Which way does friction push the lever?, explored');
    expect(explored()).not.toBeNull();
    fireEvent.click(screen.getByTestId('f07-reset'));
    expect(explored()).toBeNull();
    expect(named('1. Which way does friction push the lever?')).toBeTruthy();
  });

  it('A002 is explored after both directions and the marker at the tight end; A003 after two weights', () => {
    open();
    activity('2. Wrap a band');
    reverse();
    reverse();
    slide(50);
    expect(explored()).toBeNull();
    slide(100);
    expect(explored()).not.toBeNull();
    activity('3. Measure the power');
    expect(explored()).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: '600 N' }));
    expect(explored()).not.toBeNull();
  });

  it('draws the free body of each worked example, with no number on it', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    for (const [id, figure, forces] of [['P001', 'freeP001', ['pull', 'normal', 'frictionOnBlock', 'pivot', 'pull', 'normal', 'frictionOnBlock', 'pivot']],
      ['P002', 'freeP002', ['pull', 'tension']], ['P003', 'freeP003', ['W', 'S', 'friction', 'friction', 'friction', 'friction']]] as const) {
      const body = screen.getByTestId('gear-F07-' + id).querySelector(`[data-figure=${figure}]`)!;
      expect([...body.querySelectorAll('[data-force]')].map((g) => g.getAttribute('data-force')), id).toEqual(forces);
      for (const t of body.querySelectorAll('svg text')) expect(t.textContent, id).not.toMatch(/\d/);
    }
    for (const id of ['P004', 'P101']) expect(document.querySelector(`[data-figure=free${id}]`)).toBeNull();
  });
});
