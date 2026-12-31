// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Lab from '../Lab';
import { items, solved } from '../content';
import { resetProblems } from '../Problems';
import { resetGuesses } from '../Sections';
import { metadata } from '../topic';
import type { SectionId } from '../../../src/shared/catalogue';

/** Every aria-controls on the page names an element that is on the page. */
function controlsExist() {
  for (const el of document.querySelectorAll('[aria-controls]')) expect(document.getElementById(el.getAttribute('aria-controls')!), el.textContent ?? '').not.toBeNull();
}
const show = (section: SectionId) => render(<MemoryRouter><Lab section={section} /></MemoryRouter>);
const right = (id: string) => (id.startsWith('M02-P0') ? [...solved, ...items].find((p) => p.id === id)! : undefined)!.fields.map((f) => (f.kind === 'number' ? String(f.expected) : String(f.answer)));
/** Types or picks the given answers on the card of one problem. */
function answer(id: string, values: readonly string[]) {
  const card = screen.getByTestId('mob-' + id), p = [...solved, ...items].find((x) => x.id === id)!;
  p.fields.forEach((f, i) => {
    if (f.kind === 'number') fireEvent.change(within(card).getByLabelText(f.label), { target: { value: values[i] } });
    else fireEvent.click(within(card).getByLabelText(f.options[Number(values[i])]!));
  });
  fireEvent.click(within(card).getByTestId('mob-check'));
  return card;
}

beforeEach(() => { resetProblems(); resetGuesses(); });
afterEach(() => cleanup());

describe('M02 Lab: the five written sections', () => {
  it('no section shows a draft placeholder, and each written section says that it is a draft', () => {
    for (const section of metadata.sections) {
      const view = show(section);
      expect(view.container.textContent).not.toMatch(/not written yet/i);
      expect(screen.getByTestId('lesson-content')).toBeTruthy();
      if (section !== 'experiment') expect(view.container.textContent).toContain('Draft lesson.');
      view.unmount();
    }
  });
  it('Overview: the question, the two objectives, the time, one drawing with its words, and the way on', () => {
    show('intro');
    expect(screen.getByRole('heading', { name: 'How many inputs does a machine need?' })).toBeTruthy();
    for (const o of metadata.objectives) expect(screen.getByText(o.title)).toBeTruthy();
    expect(screen.getByText('About 40 minutes for the topic')).toBeTruthy();
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('Pin A joins the frame and the boom.');
    expect(screen.getByRole('link', { name: 'Start the experiment' }).getAttribute('href')).toBe('/lab/M02/experiment');
    expect(screen.getByRole('link', { name: 'Read the concepts' }).getAttribute('href')).toBe('/lab/M02/concepts');
  });
  it('Concepts: seven ideas in order, the joint table, the slips and an unmarked guess that does not give the answer', () => {
    show('concepts');
    expect(screen.getAllByTestId('mob-concept')).toHaveLength(7);
    expect(screen.getByRole('heading', { name: '5. The mobility count' })).toBeTruthy();
    expect(screen.getByRole('table')).toBeTruthy();
    expect(screen.getByTestId('mob-concepts').textContent!.match(/Kutzbach criterion/g)).toHaveLength(1); // the name of the count, once
    const guess = screen.getByTestId('mob-guess');
    expect(within(guess).getByRole('status').textContent).toBe('This guess is not marked.');
    fireEvent.click(within(guess).getByRole('button', { name: 'Two' }));
    expect(within(guess).getByRole('status').textContent).toContain('Keep that guess.');
    expect(within(guess).getByRole('status').textContent).not.toMatch(/right|wrong|correct/i);
  });
  it('Solved problems: a worked example opens a step at a time and shows its answers only when asked', () => {
    show('solve');
    expect(screen.getAllByRole('article')).toHaveLength(8);
    const card = screen.getByTestId('mob-M02-P003');
    expect((within(card).getByTestId('mob-steps') as HTMLElement).hidden).toBe(true);
    expect(within(card).getByTestId('mob-steps').getAttribute('aria-live')).toBe('polite'); // a new step is announced
    expect(within(card).queryByTestId('mob-answer-list')).toBeNull();
    fireEvent.click(within(card).getByTestId('mob-step'));
    expect(within(card).getByTestId('mob-steps').querySelectorAll('li')).toHaveLength(1);
    for (let i = 0; i < 10; i++) fireEvent.click(within(card).getByTestId('mob-step'));
    expect(within(card).getByTestId('mob-steps').querySelectorAll('li')).toHaveLength(7);
    // The finished step button keeps the keyboard focus: it is marked as unavailable, not removed from the tab order.
    const step = within(card).getByTestId('mob-step') as HTMLButtonElement;
    expect(step.textContent).toBe('All steps shown');
    expect(step.disabled).toBe(false);
    expect(step.getAttribute('aria-disabled')).toBe('true');
    // "Show the answers" is a real toggle that says whether its panel is open; it is not a pressed-state button.
    const answers = within(card).getByTestId('mob-answers');
    expect(answers.getAttribute('aria-pressed')).toBeNull();
    expect(answers.getAttribute('aria-expanded')).toBe('false');
    expect(answers.getAttribute('aria-controls')).toBeNull(); // the panel is not on the page yet, so nothing is named
    controlsExist();
    fireEvent.click(answers);
    expect(answers.getAttribute('aria-expanded')).toBe('true');
    expect(within(card).getByTestId('mob-answer-list').id).toBe(answers.getAttribute('aria-controls'));
    expect(within(card).getByTestId('mob-answer-list').textContent).toContain('Mobility (M)1');
    controlsExist();
    fireEvent.click(answers);
    expect(within(card).queryByTestId('mob-answer-list')).toBeNull();
    expect(answers.getAttribute('aria-controls')).toBeNull();
  });
  it('Practice: starts empty, a wrong count gets the method and not the answer, the solution opens only after a try', () => {
    show('solve');
    const card = screen.getByTestId('mob-M02-P006');
    expect((within(card).getByLabelText('Links, counting the frame') as HTMLInputElement).value).toBe('');
    expect(within(card).queryByTestId('mob-solution-button')).toBeNull();
    fireEvent.click(within(card).getByTestId('mob-check'));
    expect(within(card).getByTestId('mob-result').textContent).toBe('Fill in every answer, then check.');
    answer('M02-P006', ['5', '2', '2']); // the shared pin counted once
    expect(within(card).getByTestId('mob-result').textContent).toBe('Not yet. Pin and slide joints to count (j₁): Count the links on pin A, with the frame as one of them.'); // this problem's own slip
    expect(within(card).getByTestId('mob-result').textContent).not.toContain('4');
    const solve = within(card).getByTestId('mob-solution-button');
    expect(solve.getAttribute('aria-expanded')).toBe('false');
    expect(solve.getAttribute('aria-controls')).toBeNull();
    controlsExist();
    fireEvent.click(solve);
    expect(solve.getAttribute('aria-expanded')).toBe('true');
    expect(within(card).getByTestId('mob-solution').id).toBe(solve.getAttribute('aria-controls'));
    controlsExist();
    expect(within(card).getByTestId('mob-solution').textContent).toContain('4 joints from 2 pins');
    // Editing after the check keeps the solution on offer and open.
    fireEvent.change(within(card).getByLabelText('Links, counting the frame'), { target: { value: '6' } });
    expect(within(card).getByTestId('mob-solution-button')).toBeTruthy();
    expect(within(card).getByTestId('mob-solution')).toBeTruthy();
    answer('M02-P006', right('M02-P006'));
    expect(within(card).getByTestId('mob-result').textContent).toMatch(/^Right\. /);
    // The solution is still open, so the explanation is on the card once: in the solution, not a second time after "Right."
    const why = solved.find((p) => p.id === 'M02-P006')!.explanation;
    expect(within(card).getByTestId('mob-solution').textContent).toBe(why);
    expect(within(card).getByTestId('mob-result').textContent).toBe('Right. The solution below says why.');
    expect(card.textContent!.split(why)).toHaveLength(2);
    // With the solution closed, the explanation follows "Right." instead, again once.
    fireEvent.click(within(card).getByTestId('mob-solution-button'));
    expect(within(card).queryByTestId('mob-solution')).toBeNull();
    expect(within(card).getByTestId('mob-result').textContent).toBe(`Right. ${why}`);
    expect(card.textContent!.split(why)).toHaveLength(2);
  });
  it('Assessment: one question at a time, no hint before a try, a count of right answers, and answers kept when the learner leaves and returns', () => {
    const first = show('assessment');
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.getByTestId('mob-count').textContent).toBe('0 of 8 right so far');
    expect(screen.queryByTestId('mob-hint-button')).toBeNull();
    answer('M02-P009', ['2', '2']); // the frame left out
    expect(screen.getByTestId('mob-result').textContent).toContain('Count the frame as one link.');
    expect(screen.getByTestId('mob-count').textContent).toBe('0 of 8 right so far');
    fireEvent.click(screen.getByTestId('mob-hint-button'));
    expect(screen.getByTestId('mob-hint').textContent).toBe('Which link does not move? It still counts.');
    answer('M02-P009', right('M02-P009'));
    expect(screen.getByTestId('mob-count').textContent).toBe('1 of 8 right so far');
    fireEvent.click(screen.getByRole('button', { name: 'Next question' }));
    expect(screen.getByTestId('mob-M02-P010')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Links, counting the frame'), { target: { value: '7' } });
    first.unmount();
    show('assessment');
    expect(screen.getByTestId('mob-M02-P010')).toBeTruthy();
    expect((screen.getByLabelText('Links, counting the frame') as HTMLInputElement).value).toBe('7');
    expect(screen.getByTestId('mob-count').textContent).toBe('1 of 8 right so far');
    expect(screen.getByRole('button', { name: 'Question 1, right' })).toBeTruthy();
    expect(screen.getByTestId('mob-progress').textContent).toContain('1 of 4');
  });
  it('Assessment: a hint that is open stays open while the learner edits, and the old marks are cleared by a real change', () => {
    show('assessment');
    answer('M02-P009', ['2', '2']);
    expect(screen.getAllByTestId('mob-mark').length).toBeGreaterThan(0);
    const hint = screen.getByTestId('mob-hint-button');
    expect(hint.getAttribute('aria-expanded')).toBe('false');
    expect(hint.getAttribute('aria-controls')).toBeNull();
    controlsExist();
    fireEvent.click(hint);
    controlsExist();
    expect(hint.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByTestId('mob-hint').id).toBe(hint.getAttribute('aria-controls'));
    fireEvent.change(screen.getByLabelText('Links, counting the frame'), { target: { value: '3' } });
    expect(screen.getByTestId('mob-hint').textContent).toBe('Which link does not move? It still counts.');
    expect(screen.getByTestId('mob-hint-button')).toBeTruthy();
    expect(screen.queryAllByTestId('mob-mark')).toHaveLength(0); // the marks described the old answer
    expect(screen.getByTestId('mob-result').textContent).toBe('');
    fireEvent.click(screen.getByTestId('mob-check'));
    expect(screen.getByTestId('mob-result').textContent).toMatch(/^Right\. /);
    expect(screen.getByTestId('mob-hint-button')).toBeTruthy(); // once earned, the hint stays on offer
  });
  it('Assessment: credit survives an edit that changes only spaces, and is withdrawn by an edit that changes the answer', () => {
    show('assessment');
    answer('M02-P009', right('M02-P009'));
    expect(screen.getByTestId('mob-count').textContent).toBe('1 of 8 right so far');
    const links = screen.getByLabelText('Links, counting the frame');
    fireEvent.change(links, { target: { value: '3 ' } });
    expect(screen.getByTestId('mob-count').textContent).toBe('1 of 8 right so far');
    expect(screen.getByTestId('mob-result').textContent).toMatch(/^Right\. /);
    expect(screen.getByRole('button', { name: 'Question 1, right' })).toBeTruthy();
    fireEvent.change(links, { target: { value: '4' } });
    expect(screen.getByTestId('mob-count').textContent).toBe('0 of 8 right so far');
    expect(screen.getByTestId('mob-result').textContent).toBe('');
  });
  it('Assessment: moving to another question puts the focus on its heading; arriving in the section focuses nothing', () => {
    show('assessment');
    expect(document.activeElement).toBe(document.body);
    fireEvent.click(screen.getByRole('button', { name: 'Next question' }));
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Question 2' }));
    fireEvent.click(screen.getByRole('button', { name: 'Question 5' }));
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Question 5' }));
  });
  it('a wrong option gets the feedback written for that option', () => {
    show('assessment');
    fireEvent.click(screen.getByRole('button', { name: 'Question 8' }));
    const p = items[7]!, ok = right(p.id), wrong = [0, 2].map((o) => { answer(p.id, [...ok.slice(0, -1), String(o)]); return screen.getByTestId('mob-result').textContent; });
    expect(wrong[0]).toContain('Can you trust the count here? You took the count as proof.');
    expect(wrong[1]).toContain('Can you trust the count here? You merged two bars because they line up.');
  });
  it('a choice is tied to its mark: the group and each option point at it', () => {
    show('assessment');
    fireEvent.click(screen.getByRole('button', { name: 'Question 5' }));
    const p = items[4]!, wrong = p.fields.map((f) => (f.kind === 'number' ? String(f.expected) : String((f.answer + 1) % f.options.length)));
    const card = answer(p.id, wrong), group = card.querySelector('fieldset')!;
    const mark = card.querySelector('#' + group.getAttribute('aria-describedby'))!;
    expect(mark.textContent).toBe('check this one');
    for (const radio of group.querySelectorAll('input[type=radio]')) expect(radio.getAttribute('aria-describedby')).toBe(mark.id);
  });
  it('Assessment: all eight can be answered right, four for each objective', () => {
    show('assessment');
    items.forEach((p, i) => { fireEvent.click(screen.getByRole('button', { name: new RegExp(`^Question ${i + 1}(,|$)`) })); answer(p.id, right(p.id)); });
    expect(screen.getByTestId('mob-count').textContent).toBe('8 of 8 right so far');
    expect(screen.getByTestId('mob-progress').textContent).not.toContain('3 of 4');
  });
  it('Recap: the take-away, the table, the answer to the opening question, recall prompts and the next topic', () => {
    show('summary');
    expect(screen.getByRole('heading', { name: 'Mobility is the number of separate inputs needed to hold every link in place.' })).toBeTruthy();
    expect(screen.getByRole('table')).toBeTruthy();
    expect(screen.getByTestId('mob-recap').textContent!.match(/Kutzbach criterion/g)).toHaveLength(1);
    expect(screen.getByTestId('mob-recap').textContent).toContain('which is why the arm has three cylinders');
    expect(screen.getByRole('link', { name: 'Next: Four-bar chain and inversions' }).getAttribute('href')).toBe('/lab/M03/intro');
  });
});
