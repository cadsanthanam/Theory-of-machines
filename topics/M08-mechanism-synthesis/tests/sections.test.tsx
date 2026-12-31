// @vitest-environment jsdom
// M08 written sections as a learner meets them: the Lab renders each of the five sections, and the problem cards mark, advise,
// reveal and remember as their rules say (Problems.tsx). Numbers are checked in content.test.ts; here the page is checked.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Lab from '../Lab';
import { items, n, optionKeys, solved } from '../content';
import type { PivotProblem } from '../content';
import { concepts, overview, recap } from '../lesson';
import { resetProblems, shown } from '../Problems';
import { metadata } from '../topic';
import type { SectionId } from '../../../src/shared/catalogue';

const all = [...solved, ...items];
const find = (id: string): PivotProblem => { const p = all.find((x) => x.id === id); if (!p) throw new Error('no problem ' + id); return p; };
const show = (section: SectionId) => render(<MemoryRouter><Lab section={section} /></MemoryRouter>);
/** The right answers of a problem as a learner would type or pick them. */
const right = (p: PivotProblem) => p.fields.map((f) => (f.kind === 'number' ? n(f.expected, f.decimals) : String(f.answer)));
/** Types or picks the given answers on the card of one problem, then checks them. */
function answer(id: string, values: readonly string[], check = true) {
  const card = screen.getByTestId('pv-' + id), p = find(id);
  p.fields.forEach((f, i) => {
    if (values[i] === undefined) return;
    if (f.kind === 'number') fireEvent.change(within(card).getByLabelText(new RegExp('^' + f.label.replace(/[()]/g, '\\$&'))), { target: { value: values[i] } });
    else if (values[i] !== '') fireEvent.click(within(card).getByLabelText(f.options[Number(values[i])]!));
  });
  if (check) fireEvent.click(within(card).getByTestId('pv-check'));
  return card;
}
const withOne = (p: PivotProblem, id: string, value: string) => p.fields.map((f, i) => (f.id === id ? value : right(p)[i]!));
const result = (card: HTMLElement) => within(card).getByTestId('pv-result').textContent;
/** Every aria-controls on the page names an element that is on the page. */
function controlsExist() {
  for (const el of document.querySelectorAll('[aria-controls]')) expect(document.getElementById(el.getAttribute('aria-controls')!), el.textContent ?? '').not.toBeNull();
}

beforeEach(() => resetProblems());
afterEach(() => cleanup());

describe('M08 Lab: the five written sections', () => {
  it('every section renders authored content, and none shows the draft placeholder', () => {
    const marker: Record<SectionId, string> = { intro: 'pv-intro', concepts: 'pv-concepts', experiment: '', solve: 'pv-solve', assessment: 'pv-assessment', summary: 'pv-summary' };
    for (const section of metadata.sections) {
      const view = show(section);
      expect(view.container.textContent, section).not.toMatch(/not written yet/i);
      expect(screen.getByTestId('lesson-content')).toBeTruthy();
      if (marker[section]) expect(screen.getByTestId(marker[section]), section).toBeTruthy();
      else expect(screen.getByTestId('try-find').getAttribute('aria-label'), 'the Experiment is still the wiper bench').toBe('Find the pivot');
      expect(view.container.querySelectorAll('h1')).toHaveLength(0);
      view.unmount();
    }
  });
  it('Overview: the question, both objectives, the time, one drawing with its words, and the ways on', () => {
    show('intro');
    expect(screen.getByRole('heading', { level: 2, name: overview.heading })).toBeTruthy();
    for (const o of metadata.objectives) expect(screen.getByText(o.title)).toBeTruthy();
    expect(screen.getByText(overview.question)).toBeTruthy();
    expect(screen.getByText(`About ${metadata.estimatedMinutes} minutes for the topic`)).toBeTruthy();
    const drawings = screen.getAllByRole('img');
    expect(drawings).toHaveLength(1); expect(drawings[0]!.getAttribute('aria-label')).toMatch(/^Squared paper\. A blade with marks A and B\./);
    expect(screen.getByRole('link', { name: 'Start the experiment' }).getAttribute('href')).toBe('/lab/M08/experiment');
    expect(screen.getByRole('link', { name: 'Read the concepts' }).getAttribute('href')).toBe('/lab/M08/concepts');
    expect(overview.prior.map((p) => screen.getByRole('link', { name: p.label }).getAttribute('href'))).toEqual(overview.prior.map((p) => p.to));
  });
  it('Concepts: six ideas in order, each with its common mistake and a question to open, five of them with a drawing', () => {
    const view = show('concepts');
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([...concepts.map((c, i) => `${i + 1}. ${c.title}`), 'Symbols and units']);
    for (const c of concepts) {
      const section = screen.getByTestId('pv-concept-' + c.id);
      expect(within(section).getByText(c.gist)).toBeTruthy(); expect(section.textContent).toContain('Common mistake. ' + c.slip);
      expect(section.querySelector('details > summary')!.textContent).toBe(c.ask[0]); expect(section.querySelector('details')!.open).toBe(false);
      expect(within(section).queryAllByRole('img')).toHaveLength(c.caption ? 1 : 0);
      if (c.equation) expect(within(section).getByText(c.equation)).toBeTruthy();
    }
    expect(screen.getAllByRole('img')).toHaveLength(5);
    expect(screen.getByRole('table')).toBeTruthy(); expect(screen.getByRole('heading', { name: 'What the model leaves out' })).toBeTruthy();
    // No two drawings on the page share a clip path, so one drawing is never cut by another's frame.
    const ids = [...view.container.querySelectorAll('clipPath')].map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('Recap: the ideas, the relations, a recall question for each objective, the words, and the way to the next topic', () => {
    show('summary');
    for (const idea of recap.ideas) expect(screen.getByText(idea)).toBeTruthy();
    expect(screen.getAllByRole('row')).toHaveLength(recap.table.length + 1);
    for (const r of recap.recall) expect(screen.getByText(r.prompt).closest('details')!.textContent).toContain(r.answer);
    expect([...document.querySelectorAll('.pv-glossary dt')].map((d) => d.textContent)).toEqual(recap.glossary.map(([term]) => term));
    expect(screen.getByRole('link', { name: recap.next.label }).getAttribute('href')).toBe(recap.next.to);
    expect(screen.getByRole('link', { name: 'All plant stations' }).getAttribute('href')).toBe('/plant');
  });
});

describe('M08 Solved problems', () => {
  it('four worked examples, each beside its practice problem, each with a drawing of its givens', () => {
    show('solve');
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([1, 2, 3, 4].flatMap((k) => [`Worked example ${k}`, `Practice ${k}`]));
    for (const p of solved) { const card = screen.getByTestId('pv-' + p.id); expect(within(card).getAllByRole('img')).toHaveLength(1); expect(within(card).getByRole('list', { name: 'Given' }).children).toHaveLength(p.given!.length); }
    expect(screen.getByRole('link', { name: 'Next: Assessment' }).getAttribute('href')).toBe('/lab/M08/assessment');
  });
  it('a worked example shows its steps one at a time and says when all are shown, without losing the button', () => {
    show('solve');
    const p = find('M08-P013'), card = screen.getByTestId('pv-M08-P013'), steps = p.methods![0]!.steps, button = within(card).getByTestId('pv-step');
    expect(within(card).getByTestId('pv-steps').hidden).toBe(true); expect(button.textContent).toBe('Show the first step');
    fireEvent.click(button);
    expect(within(card).getByTestId('pv-steps').hidden).toBe(false); expect(within(card).getAllByRole('listitem').filter((li) => li.closest('ol')).map((li) => li.textContent)).toEqual([steps[0]]);
    expect(button.textContent).toBe('Show the next step');
    for (let i = 1; i < steps.length; i++) fireEvent.click(button);
    expect(within(card).getByTestId('pv-steps').querySelectorAll('li')).toHaveLength(steps.length);
    expect(button.textContent).toBe('All steps shown'); expect(button.getAttribute('aria-disabled')).toBe('true'); expect((button as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(button);
    expect(within(card).getByTestId('pv-steps').querySelectorAll('li')).toHaveLength(steps.length);
  });
  it('the answers of a worked example open and close, and print a true minus sign and the unit', () => {
    show('solve');
    const p = find('M08-P015'), card = screen.getByTestId('pv-M08-P015'), toggle = within(card).getByTestId('pv-answers');
    expect(within(card).queryByTestId('pv-answer-list')).toBeNull(); expect(toggle.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(toggle);
    expect([...within(card).getByTestId('pv-answer-list').querySelectorAll('dd')].map((d) => d.textContent)).toEqual(p.fields.map(shown));
    expect(within(card).getByTestId('pv-answer-list').textContent).toContain('−20 mm'); expect(within(card).getByTestId('pv-answer-list').textContent).toContain('36.9°');
    expect(toggle.getAttribute('aria-expanded')).toBe('true'); controlsExist();
    fireEvent.click(toggle);
    expect(within(card).queryByTestId('pv-answer-list')).toBeNull();
  });
  it('a practice problem: right answers are praised with the reason, typed with a keyboard minus or a true minus', () => {
    show('solve');
    const p = find('M08-P014');
    const card = answer(p.id, right(p));
    expect(result(card)).toBe('Right. ' + p.explanation);
    expect(within(card).getAllByTestId('pv-mark').map((m) => m.textContent)).toEqual(p.fields.map(() => 'right'));
    answer(p.id, withOne(p, 'x', '-10'));
    expect(result(card)).toBe('Right. ' + p.explanation);
  });
  it('a wrong number that a known slip gives is told that slip; another wrong number is told what to check', () => {
    show('solve');
    const p = find('M08-P014'), trap = p.advice.arm!.traps![0]!;
    const card = answer(p.id, withOne(p, 'arm', String(trap.value)));
    expect(result(card)).toBe('Not yet. Arm from the pivot to mark A: ' + trap.says);
    expect(trap.says).toMatch(/how far mark A moves/);
    expect(within(card).getAllByTestId('pv-mark').map((m) => m.textContent)).toEqual(['right', 'right', 'check this one', 'right', 'right']);
    expect(within(card).getByLabelText(/^Arm from the pivot to mark A/).getAttribute('aria-invalid')).toBe('true');
    answer(p.id, withOne(p, 'arm', '3'));
    expect(result(card)).toBe('Not yet. Arm from the pivot to mark A: ' + p.advice.arm!.check);
  });
  it('a wrong option is told the slip written for that option, not a general line', () => {
    show('solve');
    const p = find('M08-P018'), field = p.fields.find((f) => f.id === 'carries')!;
    if (field.kind !== 'choice') throw new Error('not a choice');
    const said = optionKeys(field).map((_, i) => (i === field.answer ? null : result(answer(p.id, withOne(p, 'carries', String(i))))));
    optionKeys(field).forEach((key, i) => { if (i !== field.answer) expect(said[i], key).toBe('Not yet. What this peg can do: ' + p.advice.carries!.options![key]); });
    expect(new Set(said.filter(Boolean)).size).toBe(3);
  });
  it('an empty answer and a word in place of a number are told so; nothing is marked right by accident', () => {
    show('solve');
    const p = find('M08-P020');
    const card = answer(p.id, ['', '', '']);
    expect(result(card)).toBe('Fill in every answer, then check.');
    expect(within(card).getAllByTestId('pv-mark').map((m) => m.textContent)).toEqual(['needs an answer', 'needs an answer', 'needs an answer']);
    answer(p.id, withOne(p, 'd', 'thirteen'));
    expect(result(card)).toBe('Distance from the peg to the pivot (d): type a number, with no unit.');
    expect(within(card).getAllByTestId('pv-mark')[0]!.textContent).toBe('enter a number');
  });
  it('an edit clears the marks and the feedback, because they described the old answer; an edit of spaces only does not', () => {
    show('solve');
    const p = find('M08-P014'), card = answer(p.id, right(p));
    fireEvent.change(within(card).getByLabelText(/^Arm from the pivot to mark A/), { target: { value: right(p)[2] + ' ' } });
    expect(result(card)).toBe('Right. ' + p.explanation);
    fireEvent.change(within(card).getByLabelText(/^Arm from the pivot to mark A/), { target: { value: '99' } });
    expect(result(card)).toBe(''); expect(within(card).queryAllByTestId('pv-mark')).toHaveLength(0);
  });
  it('the hint of a practice problem opens and closes; the solution is offered only after a complete attempt', () => {
    show('solve');
    const p = find('M08-P016'), card = screen.getByTestId('pv-' + p.id), hint = within(card).getByTestId('pv-hint-button');
    expect(within(card).queryByTestId('pv-hint')).toBeNull(); expect(within(card).queryByTestId('pv-solution-button')).toBeNull();
    fireEvent.click(hint);
    expect(within(card).getByTestId('pv-hint').textContent).toBe(p.hint); expect(hint.textContent).toBe('Hide the hint'); controlsExist();
    fireEvent.click(within(card).getByTestId('pv-check'));
    expect(within(card).queryByTestId('pv-solution-button'), 'an empty attempt does not unlock the solution').toBeNull();
    answer(p.id, withOne(p, 'x', '0'));
    fireEvent.click(within(card).getByTestId('pv-solution-button'));
    expect(within(card).getByTestId('pv-solution').textContent).toBe(p.explanation); controlsExist();
    answer(p.id, right(p));
    expect(result(card)).toBe('Right. The solution below says why.');
    expect(within(card).getByTestId('pv-hint').textContent).toBe(p.hint);
  });
  it('the answers of a practice problem are still there after a visit to another section', () => {
    const first = show('solve'), p = find('M08-P014');
    answer(p.id, right(p));
    first.unmount();
    show('intro'); cleanup();
    show('solve');
    const card = screen.getByTestId('pv-' + p.id);
    expect((within(card).getByLabelText(/^Pivot, across/) as HTMLInputElement).value).toBe(right(p)[0]);
    expect(result(card)).toBe('Right. ' + p.explanation);
    cleanup(); resetProblems(); show('solve');
    expect((within(screen.getByTestId('pv-' + p.id)).getByLabelText(/^Pivot, across/) as HTMLInputElement).value).toBe('');
  });
});

describe('M08 Assessment', () => {
  const go = (k: number) => fireEvent.click(within(screen.getByRole('navigation', { name: 'Assessment questions' })).getByRole('button', { name: new RegExp(`^Question ${k}`) }));
  it('eight questions, one at a time, with a count of those right and of each objective', () => {
    show('assessment');
    expect(within(screen.getByRole('navigation', { name: 'Assessment questions' })).getAllByRole('button')).toHaveLength(8);
    expect(screen.getByRole('heading', { level: 3, name: 'Question 1' })).toBeTruthy();
    expect(screen.getByTestId('pv-count').textContent).toBe('0 of 8 right so far');
    expect(screen.getByTestId('pv-progress').textContent).toContain(metadata.objectives[0].title + ': 0 of 4');
    expect((screen.getByRole('button', { name: 'Previous question' }) as HTMLButtonElement).disabled).toBe(true);
    items.forEach((p, i) => { go(i + 1); expect(screen.getByTestId('pv-' + p.id)).toBeTruthy(); expect(screen.queryAllByRole('img')).toHaveLength(p.figure ? 1 : 0); expect(screen.queryByTestId('pv-hint-button')).toBeNull(); });
    expect((screen.getByRole('button', { name: 'Next question' }) as HTMLButtonElement).disabled).toBe(true);
  });
  it('a right question is counted, for its objective too, and the count goes back when the answer is edited', () => {
    show('assessment');
    go(8);
    const p = find('M08-P028'), card = answer(p.id, right(p));
    expect(result(card)).toBe('Right. ' + p.explanation);
    expect(screen.getByTestId('pv-count').textContent).toBe('1 of 8 right so far');
    expect(screen.getByTestId('pv-progress').textContent).toContain(metadata.objectives[1].title + ': 1 of 4');
    expect(screen.getByTestId('pv-progress').textContent).toContain(metadata.objectives[0].title + ': 0 of 4');
    expect(screen.getByRole('button', { name: 'Question 8, right' })).toBeTruthy();
    fireEvent.change(within(card).getByLabelText(/^Size of the turn/), { target: { value: '5' } });
    expect(screen.getByTestId('pv-count').textContent).toBe('0 of 8 right so far');
  });
  it('a wrong answer of a question is told its slip, and a question that was tried says so in the list', () => {
    show('assessment');
    go(6);
    const p = find('M08-P026'), trap = p.advice.miss!.traps![0]!;
    const card = answer(p.id, withOne(p, 'miss', trap.value.toFixed(2)));
    expect(result(card)).toBe('Not yet. Miss at each mark: ' + trap.says);
    expect(trap.says).toMatch(/peg error itself/);
    expect(screen.getByRole('button', { name: 'Question 6, tried' })).toBeTruthy();
    expect(screen.getByTestId('pv-count').textContent).toBe('0 of 8 right so far');
  });
  it('moving to another question puts the focus on its heading; arriving in the section focuses nothing', () => {
    show('assessment');
    expect(document.activeElement).toBe(document.body);
    fireEvent.click(screen.getByRole('button', { name: 'Next question' }));
    expect(document.activeElement).toBe(screen.getByRole('heading', { level: 3, name: 'Question 2' }));
  });
  it('the question on show and its answers are kept while the learner looks at another section', () => {
    const first = show('assessment');
    go(3);
    const p = find('M08-P023');
    answer(p.id, right(p));
    first.unmount();
    show('assessment');
    expect(screen.getByRole('heading', { level: 3, name: 'Question 3' })).toBeTruthy();
    expect(screen.getByTestId('pv-count').textContent).toBe('1 of 8 right so far');
  });
  it('every radio button is inside a label that is its whole row, so the row is the target', () => {
    show('assessment');
    go(5);
    const radios = [...document.querySelectorAll<HTMLInputElement>('input[type=radio]')];
    expect(radios).toHaveLength(8);
    for (const r of radios) { expect(r.closest('label.pv-option')).not.toBeNull(); expect(r.closest('fieldset')!.querySelector('legend')).not.toBeNull(); }
    fireEvent.click(radios[1]!);
    expect(radios[1]!.closest('label')!.className).toContain('picked'); expect(radios[0]!.closest('label')!.className).not.toContain('picked');
  });
});
