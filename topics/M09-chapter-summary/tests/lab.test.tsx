// @vitest-environment jsdom
// The six tabs of the Chapter 1 summary: each shows what the topics have, says so where a topic has not written a tab, and keeps the end check unmarked.
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Lab from '../Lab';
import { rows } from '../summary';
import type { SectionId } from '../../../src/shared/catalogue';

afterEach(cleanup);
const show = (section: SectionId) => render(<MemoryRouter><Lab section={section} /></MemoryRouter>);

describe('the six tabs', () => {
  it('Overview: a map of eight topics with a take-away and a station link each', () => {
    show('intro');
    const map = screen.getByTestId('chapter-map');
    expect(within(map).getAllByRole('listitem')).toHaveLength(8);
    for (const r of rows) {
      expect(within(map).getByText(r.takeAway)).toBeTruthy();
      expect(within(map).getByRole('link', { name: `Station ${r.station}: ${r.stationName}` }).getAttribute('href')).toBe(`/lab/${r.id}/experiment?sub=plant`);
    }
    expect(screen.getByRole('link', { name: /Walk the whole plant/ }).getAttribute('href')).toBe('/lab/M09/experiment?sub=plant');
  });
  it('Concepts: the rule of every topic; M01 links its Concepts and the others say not written yet', () => {
    show('concepts');
    for (const r of rows) expect(within(screen.getByTestId('concept-' + r.id)).getByText(r.rule, { exact: false })).toBeTruthy();
    expect(within(screen.getByTestId('concept-M01')).getByRole('link', { name: 'Read the Concepts of M01' }).getAttribute('href')).toBe('/lab/M01/concepts');
    expect(screen.getAllByTestId('not-written')).toHaveLength(7);
    expect(screen.queryByRole('link', { name: 'Read the Concepts of M02' })).toBeNull();
  });
  it('Experiment: eight experiments, each opening its topic experiment and its station', () => {
    show('experiment');
    const list = within(screen.getByTestId('experiment-list'));
    expect(list.getAllByRole('link', { name: 'Open the experiment' }).map(a => a.getAttribute('href'))).toEqual(rows.map(r => `/lab/${r.id}/experiment`));
    expect(list.getAllByRole('link', { name: /^Open station/ })).toHaveLength(8);
    expect(list.getAllByText(/The station shares the experiment's case\./)).toHaveLength(5);
    expect(list.getAllByText(/The station has its own cases\./)).toHaveLength(3);
  });
  it('Solved problems: M01 has its problems, seven topics say not written yet', () => {
    show('solve');
    expect(within(screen.getByTestId('solved-list')).getByRole('link', { name: 'Open the solved problems of M01' }).getAttribute('href')).toBe('/lab/M01/solve');
    expect(screen.getAllByTestId('not-written')).toHaveLength(7);
  });
  it('Assessment: the end check is unmarked, retryable and shows no score', () => {
    show('assessment');
    const select = screen.getByLabelText(/shaping machine/) as HTMLSelectElement;
    const note = () => screen.getByTestId('check-feedback-M05').textContent;
    expect(note()).toBe('');
    fireEvent.change(select, { target: { value: 'M01' } });
    expect(screen.getByTestId('check-feedback-M05').getAttribute('data-verdict')).toBe('wrong');
    expect(note()).toContain('Not that one');
    fireEvent.change(select, { target: { value: 'M05' } });
    expect(screen.getByTestId('check-feedback-M05').getAttribute('data-verdict')).toBe('right');
    expect(note()).toContain('time ratio');
    expect(document.body.textContent).not.toMatch(/\d+ of \d+|\d+ correct|\d+%|seconds|points/i);
    fireEvent.click(screen.getByRole('button', { name: /Start again/ }));
    expect(select.value).toBe('');
    expect(note()).toBe('');
    expect(screen.getByTestId('assessment-list').querySelectorAll('li')).toHaveLength(8);
  });
  it('Recap: one card per topic with key idea, rule and station', () => {
    show('summary');
    for (const r of rows) {
      const card = within(screen.getByTestId('recap-' + r.id));
      expect(card.getByText(r.takeAway)).toBeTruthy();
      expect(card.getByText(r.rule)).toBeTruthy();
      expect(card.getByText(r.shows)).toBeTruthy();
    }
    expect(screen.getByRole('button', { name: /Print the recap/ })).toBeTruthy();
  });
  it('every tab says its wording is a draft', () => {
    for (const s of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) { show(s); expect(screen.getAllByText(/Draft wording, faculty review pending/).length).toBeGreaterThan(0); cleanup(); }
  });
});
