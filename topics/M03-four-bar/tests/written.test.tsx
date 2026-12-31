// @vitest-environment jsdom
// M03 written sections in the page: each of the five sections shows authored content (no placeholder), worked steps open one at a time,
// a practice answer is marked with a reason, a hint never gives the answer away, and drafts outlive a change of section (master U8).
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import Lab from '../Lab';
import { resetWrittenSession } from '../Written';
import { accuracy, practice, questions, worked } from '../content';
import { concepts, outcomes, overview, recap } from '../lesson';
import { printAnswer } from '../../../src/shared/learning/grade';
import type { SectionId } from '../../../src/shared/catalogue';

// The written pages are loaded on demand by the lab. Load them once here; after that every render below shows its page at once.
beforeAll(async () => {
  const first = render(<MemoryRouter><Lab section="intro" /></MemoryRouter>);
  await screen.findByTestId('fb-intro', {}, { timeout: 20000 });
  first.unmount();
}, 30000);
beforeEach(() => resetWrittenSession());
afterEach(() => cleanup());

const open = (section: SectionId) => render(<MemoryRouter><Lab section={section} /></MemoryRouter>);
const card = (id: string) => within(screen.getByTestId(`fb-${id}`));
const type = (el: HTMLElement, value: string) => fireEvent.change(el, { target: { value } });

describe('every section of the topic shows authored content', () => {
  const sections: [SectionId, string][] = [['intro', 'fb-intro'], ['concepts', 'fb-concepts'], ['solve', 'fb-solve'], ['assessment', 'fb-assessment'], ['summary', 'fb-summary']];
  for (const [section, testId] of sections) it(`${section}: its own page, no placeholder, no internal identifier`, () => {
    open(section);
    const page = screen.getByTestId(testId), text = page.textContent ?? '';
    expect(screen.getByTestId('lesson-content').contains(page)).toBe(true);
    expect(text.length).toBeGreaterThan(400);
    expect(text).not.toMatch(/not written yet|coming soon|undefined|NaN|\[object/i);
    expect(text).not.toMatch(/M03|LO\d|OI-\d|SSOT|P0\d\d/);
    expect(within(page).getAllByRole('heading').length).toBeGreaterThan(1);
  });

  it('Overview: the question, the four outcomes, the time, what to know first and a way into the Experiment', () => {
    open('intro');
    expect(screen.getByRole('heading', { name: overview.heading })).toBeTruthy();
    expect(screen.getByText(overview.question)).toBeTruthy();
    for (const o of outcomes) expect(screen.getByText(o.text)).toBeTruthy();
    expect(screen.getByText(/About 45 minutes/)).toBeTruthy();
    expect(screen.getByRole('link', { name: /Start the experiment/ }).getAttribute('href')).toBe('/lab/M03/experiment');
    for (const b of overview.before) expect(screen.getByRole('link', { name: b.label }).getAttribute('href')).toBe(b.to);
    expect(screen.getAllByTestId('fb-figure')).toHaveLength(1);
  });

  it('Concepts: six ideas, each with a one-line idea, a full explanation and a check; figures have a text alternative', () => {
    open('concepts');
    concepts.forEach((c, i) => {
      const box = within(screen.getByTestId(`fb-concept-${i + 1}`));
      expect(box.getByRole('heading', { name: `${i + 1}. ${c.title}` })).toBeTruthy();
      expect(box.getByText(c.gist)).toBeTruthy();
      expect(box.getByText('Full explanation')).toBeTruthy();
      expect(box.getByText(`Check yourself: ${c.check.question}`)).toBeTruthy();
      expect(box.getByText(c.check.answer)).toBeTruthy();
    });
    const figures = screen.getAllByTestId('fb-figure');
    expect(figures.length).toBeGreaterThanOrEqual(3);
    for (const svg of figures) { expect(svg.getAttribute('role')).toBe('img'); expect((svg.getAttribute('aria-label') ?? '').length).toBeGreaterThan(20); expect(svg.closest('figure')!.querySelector('figcaption')!.textContent!.length).toBeGreaterThan(10); }
    expect(screen.getByRole('table')).toBeTruthy();
  });

  it('Recap: the ideas, the table, the limits, a recall prompt for each outcome and the way on', () => {
    open('summary');
    for (const idea of recap.ideas) expect(screen.getByText(idea)).toBeTruthy();
    for (const r of recap.recall) { expect(screen.getByText(r.prompt)).toBeTruthy(); expect(screen.getByText(r.answer)).toBeTruthy(); }
    expect(screen.getAllByRole('row')).toHaveLength(recap.table.rows.length + 1);
    const names = screen.getByTestId('fb-names').textContent!;
    for (const n of recap.names) expect(names).toContain(n.plain + n.meaning);
    expect(screen.getByRole('link', { name: new RegExp(recap.next.label) }).getAttribute('href')).toBe(recap.next.to);
    expect(screen.getByRole('button', { name: 'Print this page' })).toBeTruthy();
  });
});

describe('Solved problems', () => {
  it('four worked examples, each paired with a practice problem on the same outcome', () => {
    open('solve');
    worked.forEach((w, i) => {
      expect(screen.getByRole('heading', { name: `Worked example ${i + 1}: ${w.title}` })).toBeTruthy();
      expect(screen.getByRole('heading', { name: `Practice ${i + 1}: ${practice[i]!.title}` })).toBeTruthy();
    });
    expect(screen.getAllByTestId('fb-step')).toHaveLength(4);
    expect(screen.getAllByTestId('fb-check')).toHaveLength(4);
    expect(screen.getByTestId('fb-accuracy').textContent).toBe(accuracy);
  });

  it('a worked example opens one step at a time and shows its answers only when asked', () => {
    open('solve');
    const w = worked[0]!, box = card(w.id), steps = w.steps!;
    expect(box.queryByRole('list', { name: '' })).toBeNull();
    expect(box.queryByText(steps[0]!)).toBeNull();
    expect(box.queryByTestId('fb-answer-list')).toBeNull();
    expect(box.getByTestId('fb-step').hasAttribute('aria-disabled')).toBe(false);
    fireEvent.click(box.getByTestId('fb-step'));
    expect(box.getByText(steps[0]!)).toBeTruthy();
    expect(box.queryByText(steps[1]!)).toBeNull();
    for (let i = 1; i < steps.length; i++) fireEvent.click(box.getByTestId('fb-step'));
    for (const s of steps) expect(box.getByText(s)).toBeTruthy();
    // At the end the button says so and does nothing more, but it is not disabled: it keeps the keyboard focus it has.
    const step = box.getByTestId('fb-step') as HTMLButtonElement;
    step.focus();
    expect(step.textContent).toBe('All steps shown');
    expect(step.getAttribute('aria-disabled')).toBe('true');
    expect(step.disabled).toBe(false);
    fireEvent.click(step);
    expect(box.getAllByRole('listitem').filter(li => li.closest('.fb-steps'))).toHaveLength(steps.length);
    expect(document.activeElement).toBe(step);
    const show = box.getByTestId('fb-answers');
    expect(show.getAttribute('aria-expanded')).toBe('false');
    expect(show.hasAttribute('aria-controls')).toBe(false); // nothing to point at while the answers are not on the page
    fireEvent.click(show);
    const answers = box.getByTestId('fb-answer-list').textContent!;
    for (const f of w.fields) expect(answers).toContain(printAnswer(f));
    // A disclosure, not a one-way press: it says it is open, names what it opens, and closes again.
    expect(show.getAttribute('aria-expanded')).toBe('true');
    expect(show.getAttribute('aria-controls')).toBe(box.getByTestId('fb-answer-list').id);
    expect(show.hasAttribute('aria-pressed')).toBe(false);
    expect(show.textContent).toBe('Hide the answers');
    fireEvent.click(show);
    expect(box.queryByTestId('fb-answer-list')).toBeNull();
    expect(show.getAttribute('aria-expanded')).toBe('false');
    expect(show.hasAttribute('aria-controls')).toBe(false);
    expect(show.textContent).toBe('Show the answers');
  });

  it('practice: an empty check asks for answers, a wrong answer gets the reason, the right answers are confirmed, and the solution opens after a try', () => {
    open('solve');
    const p = practice[0]!, box = card(p.id), result = () => box.getByTestId('fb-result').textContent;
    const [AD, mu] = box.getAllByRole('textbox') as [HTMLInputElement, HTMLInputElement];
    expect(result()).toBe('');
    expect(box.queryByTestId('fb-solution')).toBeNull();
    fireEvent.click(box.getByTestId('fb-check'));
    expect(result()).toBe('Fill in every answer, then check.');
    expect(box.queryByTestId('fb-solution')).toBeNull();
    type(AD, '130 mm'); type(mu, '91.8');
    fireEvent.click(box.getByTestId('fb-check'));
    expect(result()).toBe('Enter each number without its unit, then check.');
    type(AD, '120'); type(mu, '91.8');
    fireEvent.click(box.getByTestId('fb-check'));
    expect(result()).toBe(`Not yet. ${p.fields[0]!.label} · ${p.fields[0]!.slip} You can change an answer and check again.`);
    expect(box.getAllByTestId('fb-mark').map(m => m.textContent)).toEqual(['check this one', 'right']);
    expect(AD.getAttribute('aria-invalid')).toBe('true');
    expect(box.getByTestId('fb-solution').textContent).toContain(p.steps![0]!);
    type(AD, '130');
    expect(result()).toBe('');
    fireEvent.click(box.getByTestId('fb-check'));
    expect(result()).toBe(`Right. ${p.explanation}`);
    expect(AD.getAttribute('aria-invalid')).toBeNull();
    // A space typed after a marked answer is not a new answer: the marks and the message stay. A changed digit clears them.
    type(AD, '130 '); type(mu, ' 91.8');
    expect(result()).toBe(`Right. ${p.explanation}`);
    expect(box.getAllByTestId('fb-mark').map(m => m.textContent)).toEqual(['right', 'right']);
    expect(AD.value).toBe('130 ');
    type(AD, '131 ');
    expect(result()).toBe('');
    expect(box.queryAllByTestId('fb-mark')).toHaveLength(0);
  });

  it('a hint is shown on request and does not contain a marked answer', () => {
    open('solve');
    for (const p of practice) {
      const box = card(p.id);
      expect(box.queryByTestId('fb-hint')).toBeNull();
      const button = box.getByTestId('fb-hint-button');
      expect(button.getAttribute('aria-expanded')).toBe('false');
      expect(button.hasAttribute('aria-controls')).toBe(false);
      fireEvent.click(button);
      expect(box.getByTestId('fb-hint').textContent).toBe(p.hint);
      expect(button.getAttribute('aria-expanded')).toBe('true');
      expect(button.getAttribute('aria-controls')).toBe(box.getByTestId('fb-hint').id);
      expect(button.hasAttribute('aria-pressed')).toBe(false);
      fireEvent.click(button);
      expect(box.queryByTestId('fb-hint')).toBeNull();
      expect(button.getAttribute('aria-expanded')).toBe('false');
      expect(button.hasAttribute('aria-controls')).toBe(false);
    }
  });

  it('answers typed in Solved problems are still there after visiting another section', () => {
    const first = open('solve'), p = practice[1]!;
    const inputs = card(p.id).getAllByRole('textbox') as HTMLInputElement[];
    type(inputs[0]!, '205');
    fireEvent.click(card(worked[2]!.id).getByTestId('fb-step'));
    first.unmount();
    open('concepts'); cleanup();
    open('solve');
    expect((card(p.id).getAllByRole('textbox')[0] as HTMLInputElement).value).toBe('205');
    expect(card(worked[2]!.id).getByText(worked[2]!.steps![0]!)).toBeTruthy();
  });
});

describe('Assessment', () => {
  const count = () => screen.getByTestId('fb-count').textContent;
  it('eight questions, one at a time, with no worked steps and no answers on the page', () => {
    open('assessment');
    expect(within(screen.getByRole('navigation', { name: 'Assessment questions' })).getAllByRole('button')).toHaveLength(8);
    expect(screen.getByRole('heading', { name: 'Question 1 of 8' })).toBeTruthy();
    expect(count()).toBe('0 of 8 questions right');
    expect(screen.getByTestId('fb-accuracy').textContent).toBe(accuracy);
    expect(screen.queryByTestId('fb-step')).toBeNull();
    expect(screen.queryByTestId('fb-answers')).toBeNull();
    expect(screen.queryByTestId('fb-solution')).toBeNull();
    // At either end the button that has nowhere to go says so and does nothing, and stays focusable.
    const previous = screen.getByRole('button', { name: 'Previous question' }) as HTMLButtonElement, next = screen.getByRole('button', { name: 'Next question' }) as HTMLButtonElement;
    expect(previous.getAttribute('aria-disabled')).toBe('true');
    expect(previous.disabled).toBe(false);
    expect(next.hasAttribute('aria-disabled')).toBe(false);
    fireEvent.click(previous);
    expect(screen.getByRole('heading', { name: 'Question 1 of 8' })).toBeTruthy();
    next.focus();
    for (let i = 0; i < 9; i++) fireEvent.click(next);
    expect(screen.getByRole('heading', { name: 'Question 8 of 8' })).toBeTruthy();
    expect(next.getAttribute('aria-disabled')).toBe('true');
    expect(next.disabled).toBe(false);
    expect(document.activeElement).toBe(next);
    expect(previous.hasAttribute('aria-disabled')).toBe(false);
  });

  it('a right answer is counted against its outcome, kept when another question is opened, and withdrawn when the answer is changed', () => {
    open('assessment');
    fireEvent.click(screen.getByRole('button', { name: 'Question 3' }));
    const q = questions[2]!, box = () => card(q.id);
    expect(screen.getByRole('heading', { name: `Question 3: ${q.title}` })).toBeTruthy();
    type(box().getByRole('textbox'), '130');
    fireEvent.click(box().getByRole('radio', { name: 'Yes' }));
    fireEvent.click(box().getByTestId('fb-check'));
    const closes = q.fields[1]!;
    if (closes.kind !== 'choice') throw new Error('expected a choice');
    expect(box().getByTestId('fb-result').textContent).toContain(`Not yet. ${closes.label} · ${closes.slips![0]}`); // the slip of the option chosen
    expect(count()).toBe('0 of 8 questions right');
    // The wrong choice is marked on its group: named by its question, described by the mark, and flagged invalid.
    // Each radio sits in a label of class fb-option: that is only the structure the stylesheet relies on to stretch the radio over its row.
    // It is not a size check (jsdom has no layout); the 44 px rule is checked in a browser by tests/scaffold/e2e/accessibility-sweep.spec.ts.
    const group = box().getByRole('radiogroup', { name: 'Can the four links close into a loop?' });
    expect(group.getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById(group.getAttribute('aria-describedby')!)!.textContent).toBe('check this one');
    for (const radio of within(group).getAllByRole('radio')) { expect(radio.hasAttribute('aria-invalid')).toBe(false); expect(radio.closest('label')!.className).toBe('fb-option'); }
    fireEvent.click(box().getByRole('radio', { name: 'No' }));
    fireEvent.click(box().getByTestId('fb-check'));
    expect(box().getByTestId('fb-result').textContent).toBe(`Right. ${q.explanation}`);
    expect(box().getByRole('radiogroup').hasAttribute('aria-invalid')).toBe(false);
    expect(count()).toBe('1 of 8 questions right');
    expect(screen.getByTestId('fb-outcome-2').textContent).toBe('1 of 2 right');
    expect(screen.getByTestId('fb-outcome-1').textContent).toBe('0 of 2 right');
    expect(screen.getByRole('button', { name: 'Question 3, right' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Next question' }));
    expect(screen.getByRole('heading', { name: 'Question 4 of 8' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Previous question' }));
    expect((box().getByRole('textbox') as HTMLInputElement).value).toBe('130');
    expect(box().getByTestId('fb-result').textContent).toContain('Right.');
    // A space after the answer keeps the credit; a different number withdraws it.
    type(box().getByRole('textbox'), '130 ');
    expect(count()).toBe('1 of 8 questions right');
    expect(screen.getByRole('button', { name: 'Question 3, right' })).toBeTruthy();
    type(box().getByRole('textbox'), '131');
    expect(count()).toBe('0 of 8 questions right');
    expect(screen.getByRole('button', { name: 'Question 3' })).toBeTruthy();
  });

  it('after a visit to another section the Assessment is on the same question, with its draft (master U8)', () => {
    const first = open('assessment');
    fireEvent.click(screen.getByRole('button', { name: 'Question 5' }));
    const q = questions[4]!;
    fireEvent.click(card(q.id).getAllByRole('radio')[1]!);
    first.unmount();
    open('experiment'); cleanup(); // the learner goes to try it in the Experiment and comes back
    open('assessment');
    expect(screen.getByRole('heading', { name: 'Question 5 of 8' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Question 5' }).getAttribute('aria-current')).toBe('step');
    expect((card(q.id).getAllByRole('radio')[1] as HTMLInputElement).checked).toBe(true);
    cleanup();
    resetWrittenSession(); // a fresh page session starts at the first question
    open('assessment');
    expect(screen.getByRole('heading', { name: 'Question 1 of 8' })).toBeTruthy();
  });

  it('every question can be answered right from its own printed answers', () => {
    open('assessment');
    questions.forEach((q, i) => {
      fireEvent.click(screen.getByRole('button', { name: new RegExp(`^Question ${i + 1}(, right)?$`) }));
      const box = card(q.id), boxes = box.queryAllByRole('textbox'), groups = box.queryAllByRole('radiogroup');
      let n = 0, g = 0;
      for (const f of q.fields) {
        if (f.kind === 'number') type(boxes[n++]!, f.expected.toFixed(f.decimals));
        else fireEvent.click(within(groups[g++]!).getAllByRole('radio')[f.answer]!);
      }
      fireEvent.click(box.getByTestId('fb-check'));
      expect(box.getByTestId('fb-result').textContent, q.id).toBe(`Right. ${q.explanation}`);
    });
    expect(count()).toBe('8 of 8 questions right');
    for (const n of [1, 2, 3, 4]) expect(screen.getByTestId(`fb-outcome-${n}`).textContent).toBe('2 of 2 right');
  });
});

describe('figures', () => {
  const supports = (svg: Element) => svg.querySelectorAll('.fb-support').length;
  it('a figure with a fixed link draws its two supports; a loop with no link fixed draws none', () => {
    open('solve');
    for (const t of [...worked, ...practice]) if (t.figure) expect(supports(card(t.id).getByTestId('fb-figure')), t.id).toBe(t.figure.look === 'plain' ? 0 : 2);
    // Worked example 3 fixes each link in turn, practice 3 asks about two different fixed links: neither drawing may ground one.
    expect(supports(card(worked[2]!.id).getByTestId('fb-figure'))).toBe(0);
    expect(supports(card(practice[2]!.id).getByTestId('fb-figure'))).toBe(0);
    expect(supports(card(worked[0]!.id).getByTestId('fb-figure'))).toBe(2);
    cleanup();
    open('assessment');
    questions.forEach((q, i) => {
      fireEvent.click(screen.getByRole('button', { name: new RegExp(`^Question ${i + 1}(, right)?$`) }));
      const figure = card(q.id).queryByTestId('fb-figure');
      if (q.figure) expect(supports(figure!), q.id).toBe(q.figure.look === 'plain' ? 0 : 2); else expect(figure).toBeNull();
    });
    cleanup();
    open('concepts');
    for (const svg of screen.getAllByTestId('fb-figure')) expect(supports(svg)).toBe(2);
  });
});

describe('loading', () => {
  it('the lesson container appears only with its page: a written section, or the Experiment', () => {
    for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary'] as const) {
      open(section);
      const lesson = screen.getAllByTestId('lesson-content');
      expect(lesson).toHaveLength(1);
      expect(lesson[0]!.className).toBe('fourbar-lesson');
      expect(lesson[0]!.children).toHaveLength(1);
      cleanup();
    }
  });
});

describe('the Experiment is still the Experiment', () => {
  it('the experiment section renders the linkage lab, not a written page', () => {
    open('experiment');
    expect(screen.getByLabelText('Fixed link')).toBeTruthy();
    expect(screen.queryByTestId('fb-intro')).toBeNull();
  });
});
