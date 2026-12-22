// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Lab from '../Lab';
import { ASSESSMENT_NOTE, items, solved, trapsOf, whyOf } from '../content';
import { resetAnswers } from '../Problems';
import { concepts, others, overview, recap } from '../lesson';
import { metadata } from '../topic';
import type { SectionId } from '../../../src/shared/catalogue';
import type { ChoiceField, NumberField } from '../../../src/shared/learning/grade';
import type { Problem } from '../../../src/shared/learning/types';

// The five written sections as a learner meets them, in jsdom. What the answers must be is checked in content.test.ts against the
// independent reference; this file checks that the page shows the authored content and answers a learner the way the content says.
const show = (section: SectionId) => render(<MemoryRouter><Lab section={section} /></MemoryRouter>);
const all = [...solved, ...items];
const byId = (id: string) => all.find((p) => p.id === id)!;
const printed = (p: Problem) => p.fields.map((f) => (f.kind === 'number' ? f.expected.toFixed(f.decimals) : String(f.answer)));
/** Types or picks the given answers on the card of one problem, then presses Check. */
function answer(id: string, values: readonly string[]) {
  const card = screen.getByTestId('tgl-' + id), p = byId(id);
  p.fields.forEach((f, i) => {
    if (values[i] === '') return;
    if (f.kind === 'number') fireEvent.change(within(card).getByLabelText(f.label), { target: { value: values[i] } });
    else fireEvent.click(within(card).getByLabelText(f.options[Number(values[i])]!));
  });
  fireEvent.click(within(card).getByTestId('tgl-check'));
  return card;
}
const result = (card: HTMLElement) => within(card).getByTestId('tgl-result').textContent;

beforeEach(() => resetAnswers());
afterEach(() => cleanup());

describe('M07 Lab: the five written sections', () => {
  it('no section shows a draft placeholder, and each written section says that it is a draft', () => {
    for (const section of metadata.sections) {
      const view = show(section);
      expect(view.container.textContent).not.toMatch(/not written yet/i);
      expect(screen.getByTestId('lesson-content').className).toBe('toggle-lesson');
      if (section === 'experiment') expect(screen.getByTestId('try-toggle')).toBeTruthy();
      else if (section !== 'assessment') expect(view.container.textContent).toContain('Draft lesson: newly written');
      view.unmount();
    }
  });
  it('Overview: the question, both objectives, the time, the clamp drawing with its caption, and the ways on', () => {
    const view = show('intro');
    expect(screen.getByRole('heading', { level: 2, name: overview.heading })).toBeTruthy();
    expect(screen.getByText(overview.question)).toBeTruthy(); expect(screen.getByText(overview.tryFirst)).toBeTruthy();
    for (const o of metadata.objectives) expect(screen.getByText(o.title)).toBeTruthy();
    expect(view.container.textContent).toContain(`About ${metadata.estimatedMinutes} minutes`);
    const stage = view.container.querySelector('svg.tg-stage')!;
    expect(stage.getAttribute('role')).toBe('img'); expect(stage.getAttribute('aria-label')!.length).toBeGreaterThan(40);
    expect(screen.getByText(overview.caption)).toBeTruthy();
    expect(screen.getByRole('link', { name: /Start the experiment/ }).getAttribute('href')).toBe('/lab/M07/experiment');
    expect(screen.getByRole('link', { name: 'Read the concepts' }).getAttribute('href')).toBe('/lab/M07/concepts');
    for (const p of overview.prior) expect(screen.getByRole('link', { name: p.label }).getAttribute('href')).toBe(p.to);
  });
  it('Concepts: three ideas each with a drawing, a common mistake and a question to think about, then the two reading-only linkages', () => {
    const view = show('concepts');
    concepts.forEach((c, i) => {
      const block = screen.getByTestId('tgl-concept-' + c.id);
      expect(within(block).getByRole('heading', { level: 2, name: `${i + 1}. ${c.title}` })).toBeTruthy();
      for (const line of c.equation.split(/\s{4,}/)) expect(within(block).getByText(line)).toBeTruthy();
      expect(within(block).getAllByTestId('tgl-clamp-figure')).toHaveLength(1);
      expect(block.textContent).toContain('Common mistake. ' + c.slip);
      // The answer to the question is inside a closed disclosure until the learner opens it.
      const details = block.querySelector('details')!; expect(details.open).toBe(false); expect(details.querySelector('summary')!.textContent).toBe(c.ask[0]); expect(details.textContent).toContain(c.ask[1]);
    });
    const more = screen.getByTestId('tgl-others');
    expect(within(more).getByText(others.note)).toBeTruthy();
    expect(within(more).getAllByTestId('tgl-watt-figure')).toHaveLength(1); expect(within(more).getAllByTestId('tgl-steer-figure')).toHaveLength(1);
    expect(view.container.querySelectorAll('svg[role="img"]')).toHaveLength(5);
    for (const svg of view.container.querySelectorAll('svg[role="img"]')) expect(svg.getAttribute('aria-label')!.length).toBeGreaterThan(40);
    expect(within(screen.getByRole('region', { name: 'Symbols and units' })).getAllByRole('row').length).toBeGreaterThan(5);
    expect(screen.getByRole('link', { name: /Open the experiment/ }).getAttribute('href')).toBe('/lab/M07/experiment');
  });
  it('Solved problems: four worked examples with their drawings, each beside its practice problem', () => {
    show('solve');
    const worked = solved.filter((p) => p.kind === 'worked'), practice = solved.filter((p) => p.kind === 'practice');
    expect(screen.getAllByRole('heading', { level: 3, name: /^Worked example \d$/ })).toHaveLength(4);
    expect(screen.getAllByRole('heading', { level: 3, name: /^Practice \d$/ })).toHaveLength(4);
    expect(screen.getAllByTestId('tgl-clamp-figure')).toHaveLength(4);
    for (const w of worked) {
      const card = screen.getByTestId('lrn-' + w.id), steps = w.methods![0]!.steps;
      // Steps come one at a time: none is on the page until it is asked for.
      expect(card.textContent).not.toContain(steps[0]);
      fireEvent.click(within(card).getByTestId('lrn-step-0'));
      expect(card.textContent).toContain(steps[0]); expect(card.textContent).not.toContain(steps[1]);
    }
    for (const p of practice) { const card = screen.getByTestId('tgl-' + p.id); expect(card.textContent).toContain(p.prompt); expect(card.textContent).not.toContain(p.hint!); expect(result(card)).toBe(''); }
  });
  it('a practice problem: the hint comes on request, the printed answers are right, and the explanation follows', () => {
    show('solve');
    const p = byId('M07-P014'), card = screen.getByTestId('tgl-M07-P014');
    fireEvent.click(within(card).getByTestId('tgl-hint-button'));
    expect(within(card).getByTestId('tgl-hint').textContent).toBe(p.hint);
    fireEvent.click(within(card).getByTestId('tgl-check'));
    expect(result(card)).toBe('Fill in every answer, then check.');
    answer(p.id, printed(p));
    expect(result(card)).toBe('Right. ' + p.explanation);
    expect(within(card).getAllByTestId('tgl-mark').map((m) => m.textContent)).toEqual(p.fields.map(() => 'right'));
  });
  it('a wrong option is answered with the slip that option stands for, and a different wrong option with a different one', () => {
    show('solve');
    const p = byId('M07-P020'), field = p.fields.find((f): f is ChoiceField => f.kind === 'choice')!, at = p.fields.indexOf(field);
    const said: string[] = [];
    field.options.forEach((_, i) => {
      if (i === field.answer) return;
      const values = printed(p); values[at] = String(i);
      const card = answer(p.id, values);
      expect(result(card)).toBe(`Not yet. ${field.label}: ${whyOf(field, i)} You can change an answer and check again.`);
      said.push(result(card)!);
    });
    expect(new Set(said).size).toBe(2);
    // The marks show which answer to look at: only the choice is not right.
    expect(within(screen.getByTestId('tgl-M07-P020')).getAllByTestId('tgl-mark').map((m) => m.textContent)).toEqual(p.fields.map((_, i) => (i === at ? 'check this one' : 'right')));
  });
  it('a number that a known slip gives is answered with that slip; any other wrong number with the general pointer', () => {
    show('solve');
    const p = byId('M07-P016'), field = p.fields.find((f): f is NumberField => f.kind === 'number' && f.id === 'perDeg')!, at = p.fields.indexOf(field);
    for (const trap of trapsOf(field)) {
      const values = printed(p); values[at] = trap.value.toFixed(3);
      expect(result(answer(p.id, values))).toBe(`Not yet. ${field.label}: ${trap.say} You can change an answer and check again.`);
    }
    expect(trapsOf(field).length).toBe(2);
    const values = printed(p); values[at] = '9.99';
    expect(result(answer(p.id, values))).toBe(`Not yet. ${field.label}: ${p.slip} You can change an answer and check again.`);
    // Changing an answer clears the old verdict until Check is pressed again.
    fireEvent.change(within(screen.getByTestId('tgl-M07-P016')).getByLabelText(field.label), { target: { value: field.expected.toFixed(2) } });
    expect(result(screen.getByTestId('tgl-M07-P016'))).toBe('');
  });
  it('Assessment: eight questions without hints, a count that follows the answers, and answers that are still there after leaving', () => {
    const view = show('assessment');
    expect(screen.getByTestId('tgl-note').textContent).toBe(ASSESSMENT_NOTE);
    expect(screen.getAllByRole('heading', { level: 3, name: /^Question \d$/ })).toHaveLength(8);
    expect(screen.queryByTestId('tgl-hint-button')).toBeNull();
    expect(screen.getByTestId('tgl-count').textContent).toBe('0 of 8 right so far');
    answer('M07-P021', printed(byId('M07-P021')));
    expect(screen.getByTestId('tgl-count').textContent).toBe('1 of 8 right so far');
    const wrong = printed(byId('M07-P026')); wrong[0] = String((byId('M07-P026').fields[0] as ChoiceField).answer === 0 ? 1 : 0);
    answer('M07-P026', wrong);
    expect(screen.getByTestId('tgl-count').textContent).toBe('1 of 8 right so far');
    answer('M07-P026', printed(byId('M07-P026')));
    expect(screen.getByTestId('tgl-count').textContent).toBe('2 of 8 right so far');
    // A right answer that is then changed no longer counts until it is checked again.
    fireEvent.change(within(screen.getByTestId('tgl-M07-P021')).getByLabelText('Arm turn'), { target: { value: '1' } });
    expect(screen.getByTestId('tgl-count').textContent).toBe('1 of 8 right so far');
    view.unmount();
    show('assessment');
    expect(screen.getByTestId('tgl-count').textContent).toBe('1 of 8 right so far');
    expect((within(screen.getByTestId('tgl-M07-P021')).getByLabelText('Arm turn') as HTMLInputElement).value).toBe('1');
    expect(result(screen.getByTestId('tgl-M07-P026'))).toBe('Right. ' + byId('M07-P026').explanation);
  });
  it('every answer field has a name a screen reader can say, and each group of options is a named group', () => {
    show('assessment');
    for (const p of items) {
      const card = screen.getByTestId('tgl-' + p.id);
      expect(card.getAttribute('aria-labelledby')).toBe(p.id + '-h'); expect(document.getElementById(p.id + '-h')).not.toBeNull();
      for (const f of p.fields) {
        if (f.kind === 'number') expect(within(card).getByLabelText(f.label).tagName).toBe('INPUT');
        else { const group = within(card).getByRole('group', { name: f.label }); expect(within(group).getAllByRole('radio')).toHaveLength(f.options.length); }
      }
      expect(within(card).getByTestId('tgl-result').getAttribute('role')).toBe('status');
    }
    for (const el of document.querySelectorAll('[aria-describedby]')) expect(document.getElementById(el.getAttribute('aria-describedby')!)).not.toBeNull();
  });
  it('Recap: key ideas, the relations, recall questions closed until opened, the glossary and the way on', () => {
    const view = show('summary');
    for (const idea of recap.ideas) expect(screen.getByText(idea)).toBeTruthy();
    expect(screen.getByRole('table')).toBeTruthy();
    for (const row of recap.table) expect(screen.getByRole('rowheader', { name: row[0] })).toBeTruthy();
    const closed = [...view.container.querySelectorAll('details')];
    expect(closed).toHaveLength(recap.recall.length + 1); expect(closed.every((d) => !d.open)).toBe(true);
    for (const [term] of recap.glossary) expect(screen.getByText(term, { selector: 'dt' })).toBeTruthy();
    expect(screen.getByRole('link', { name: recap.next.label }).getAttribute('href')).toBe(recap.next.to);
    expect(screen.getByRole('link', { name: 'Back to the experiment' }).getAttribute('href')).toBe('/lab/M07/experiment');
  });
});
