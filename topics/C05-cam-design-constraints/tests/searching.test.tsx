// @vitest-environment jsdom
// The written pages draw before their least-size searches have run. Until a search is in, what prints it says it is being worked out, and
// nothing from it is marked or shown as an answer. A search, once run, stays run for the whole visit, so each test starts with fresh modules.
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SectionId } from '../../../src/shared/catalogue';

const ran = vi.hoisted(() => ({ searches: [] as string[] }));
vi.mock('../model', async (original) => {
  const real = await original<typeof import('../model')>();
  const SEARCHING = ['base-radius', 'offset', 'stroke-angle', 'roller-radius'];
  return {
    ...real,
    solve: (input: Parameters<typeof real.solve>[0]) => { if (SEARCHING.includes(input.change)) ran.searches.push(input.change); return real.solve(input); },
    equalStrokesOffset: (...a: Parameters<typeof real.equalStrokesOffset>) => { ran.searches.push('equal'); return real.equalStrokesOffset(...a); },
    pointedStrokeAngle: (...a: Parameters<typeof real.pointedStrokeAngle>) => { ran.searches.push('pointed'); return real.pointedStrokeAngle(...a); },
  };
});

const fresh = async () => {
  vi.resetModules();
  ran.searches.length = 0;
  return { ...(await import('../content')), ...(await import('../lesson')) };
};

describe('each card and concept names the searches it prints', () => {
  it('draws every card and concept the first time without a search', async () => {
    const m = await fresh();
    const cards = [...m.solvedCards(), ...m.itemCards()], concepts = m.conceptsSoFar();
    expect(ran.searches).toEqual([]);
    expect(cards.filter((c) => c.searching.length).map((c) => c.problem.id.slice(4))).toEqual(['P001', 'P003', 'P002', 'P005', 'P006', 'P008', 'P105']);
    expect(concepts.filter((c) => c.searching.length).map((c) => c.concept.id)).toEqual(['changes', 'undercut', 'least-base']);
  });
  it('can draw each of them in full from its own searches alone', async () => {
    const first = await fresh();
    const waiting = [
      ...[...first.solvedCards(), ...first.itemCards()].filter((c) => c.searching.length).map((c) => ({ id: c.problem.id, needs: c.searching })),
      ...first.conceptsSoFar().filter((c) => c.searching.length).map((c) => ({ id: c.concept.id, needs: c.searching })),
    ];
    expect(waiting.length).toBe(10);
    for (const { id, needs } of waiting) {
      const m = await fresh();
      for (const key of needs) m.SEARCHES[key].run();
      ran.searches.length = 0;
      const card = id.startsWith('C05-') ? [...m.solvedCards(), ...m.itemCards()].find((c) => c.problem.id === id)! : m.conceptsSoFar().find((c) => c.concept.id === id)!;
      expect(card.searching, id).toEqual([]);
      expect(ran.searches, id).toEqual([]);
    }
  }, 60_000);
});

describe('a page whose searches are still to run', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { cleanup(); vi.useRealTimers(); });
  const show = async (section: SectionId) => {
    await fresh();
    const { default: Lab } = await import('../Lab');
    (await import('../../../src/shared/gears/Problems')).resetGearProblems();
    return render(createElement(MemoryRouter, null, createElement(Lab, { section })));
  };
  /** One frame and its timer: room for one search. */
  const turn = () => act(async () => { await vi.advanceTimersByTimeAsync(20); });
  const settle = async () => { for (let i = 0; i < 20; i++) await turn(); };
  const card = (id: string) => within(screen.getByTestId('gear-C05-' + id));
  const progress = () => screen.getByTestId('c05-progress').textContent;
  const noNumbersMissing = () => expect(document.body.textContent).not.toContain('NaN');

  it('is drawn before any search runs, and runs them one at a time', async () => {
    await show('solve');
    expect(ran.searches).toEqual([]);
    expect(card('P001').getByTestId('c05-working').textContent).toBe('Working this out…');
    expect(card('P001').getByText(/Is it over the limit/)).toBeTruthy();
    expect(card('P010').queryByTestId('c05-working')).toBeNull();
    expect(progress()).toBe('Working this out…');
    noNumbersMissing();
    await turn();
    expect(ran.searches).toHaveLength(1);
    await turn();
    expect(ran.searches).toHaveLength(2);
    noNumbersMissing();
    await settle();
    expect(screen.queryAllByTestId('c05-working')).toEqual([]);
    expect(progress()).toBe('Every value on this page is in.');
    noNumbersMissing();
  });
  it('holds Check until the question’s search is in, then marks what was typed', async () => {
    await show('assessment');
    const box = () => card('P105').getByRole('textbox') as HTMLInputElement, result = () => card('P105').getByTestId('gear-result').textContent;
    fireEvent.change(box(), { target: { value: '13' } });
    fireEvent.click(card('P105').getByTestId('gear-check'));
    expect(ran.searches).toEqual([]);
    expect(result()).toBe('');
    expect(box().getAttribute('aria-invalid')).toBeNull();
    expect(card('P105').queryByTestId('gear-mark')).toBeNull();
    expect(screen.getByTestId('gear-count').textContent).toBe('0 of 8 right so far');
    expect(progress()).toContain('It will show when ready.');
    await settle();
    expect(box().value).toBe('13');
    expect(result()).toMatch(/^Right\./);
    expect(screen.getByTestId('gear-count').textContent).toBe('1 of 8 right so far');
    expect(card('P105').queryByTestId('c05-working')).toBeNull();
  });
  it('shows no answer or step of a waiting worked example, and runs the search asked for first', async () => {
    await show('solve');
    fireEvent.click(card('P005').getByTestId('gear-answers'));
    expect(card('P005').queryByTestId('gear-answer-list')).toBeNull();
    await turn();
    expect(ran.searches).toEqual(['base-radius']);
    expect(card('P005').queryByTestId('c05-working')).toBeNull();
    expect(card('P001').getByTestId('c05-working')).toBeTruthy();
    expect(card('P005').getByTestId('gear-answer-list').textContent).toContain('mm');
    noNumbersMissing();
    fireEvent.click(card('P001').getByTestId('gear-step'));
    expect(card('P001').getByTestId('gear-steps').textContent).toBe('');
    await settle();
    expect(card('P001').getByTestId('gear-steps').querySelectorAll('li')).toHaveLength(1);
  });
  it('writes the three concepts that need searches once those are in, and their checks with them', async () => {
    await show('concepts');
    const concept = (id: string) => document.querySelector(`[data-concept=${id}]`) as HTMLElement;
    for (const id of ['changes', 'undercut', 'least-base']) {
      expect(within(concept(id)).getByTestId('c05-working'), id).toBeTruthy();
      expect(within(concept(id)).queryByTestId('gear-quick'), id).toBeNull();
    }
    expect(within(concept('limit')).getByTestId('gear-quick')).toBeTruthy();
    expect(ran.searches).toEqual([]);
    noNumbersMissing();
    await settle();
    for (const id of ['changes', 'undercut', 'least-base']) expect(within(concept(id)).getByTestId('gear-quick'), id).toBeTruthy();
    expect(screen.queryAllByTestId('c05-working')).toEqual([]);
    expect(concept('least-base').textContent).toContain('mm for no undercutting');
    noNumbersMissing();
  });
  it('runs nothing more once the page is left', async () => {
    const page = await show('solve');
    page.unmount();
    await settle();
    expect(ran.searches).toEqual([]);
  });
});
