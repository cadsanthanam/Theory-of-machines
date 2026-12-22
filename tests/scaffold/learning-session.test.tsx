// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AssessmentPage, SolvePage, resetLearningSession } from '../../src/shared/learning/Learning';
import { CaseLab } from '../../src/shared/learning/Board';
import { diagram } from '../../src/shared/learning/drawing';
import type { Problem } from '../../src/shared/learning/types';

// Codex finding on PR 84: answers were lost when the learner opened another section and came back (master U8).
const num = { kind: 'number', id: 'v', label: 'Speed', unit: 'm/s', expected: 0.5, decimals: 2 } as const;
const item: Problem = { id: 'X-T1', kind: 'item', prompt: 'Find the speed.', fields: [num], hint: 'Use v = omega r.', slip: 'Check the radius.', explanation: 'Well done.' };
const worked: Problem = { id: 'X-W1', kind: 'worked', prompt: 'Worked.', fields: [num], methods: [{ name: 'By formula', steps: ['One.', 'Two.'] }], slip: 's', explanation: 'e' };
const practice: Problem = { ...item, id: 'X-P1', kind: 'practice' };

beforeEach(() => resetLearningSession());
afterEach(() => { cleanup(); window.location.hash = ''; });

describe('learning session (answers survive leaving the section)', () => {
  it('keeps a typed answer, the checked result, no assessment hint and the right-count after the page is unmounted and shown again', () => {
    const first = render(<AssessmentPage title="X" items={[item]} />);
    expect(screen.queryByTestId('lrn-hint-button')).toBeNull();
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '0.5' } });
    fireEvent.click(screen.getByTestId('lrn-check'));
    expect(screen.getByTestId('lrn-count').textContent).toContain('1 of 1');
    first.unmount();
    render(<AssessmentPage title="X" items={[item]} />);
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('0.5');
    expect(screen.queryByTestId('lrn-hint')).toBeNull();
    expect(screen.getByTestId('lrn-count').textContent).toContain('1 of 1');
  });
  it('keeps a wrong answer and its feedback, and a worked example keeps the steps already shown', () => {
    const a = render(<AssessmentPage title="X" items={[item]} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '9' } });
    fireEvent.click(screen.getByTestId('lrn-check'));
    expect(screen.getByTestId('lrn-result').textContent).toContain('Not yet');
    a.unmount();
    const b = render(<AssessmentPage title="X" items={[item]} />);
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('9');
    expect(screen.getByTestId('lrn-result').textContent).toContain('Not yet');
    b.unmount();
    const c = render(<SolvePage title="X" problems={[worked, practice]} />);
    fireEvent.click(screen.getByTestId('lrn-step-0')); fireEvent.click(screen.getByTestId('lrn-answers'));
    fireEvent.click(screen.getByTestId('lrn-hint-button'));
    c.unmount();
    render(<SolvePage title="X" problems={[worked, practice]} />);
    expect(screen.getByTestId('lrn-method-0').querySelectorAll('li')).toHaveLength(1);
    expect(screen.getByTestId('lrn-hint').textContent).toBe(practice.hint);
    expect(screen.getByTestId('lrn-answer-list')).toBeTruthy();
  });
  it('a reset starts every section again', () => {
    const a = render(<AssessmentPage title="X" items={[item]} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '0.5' } });
    a.unmount(); resetLearningSession();
    render(<AssessmentPage title="X" items={[item]} />);
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('');
  });
});

const drawing = diagram('m/s', ['b', [1, 0], 'Draw it to the right.']);
const drawnItem: Problem = { ...item, id: 'X01-T2', diagram: drawing };
const drawnWorked: Problem = { ...worked, id: 'X01-W2', diagram: drawing };

describe('the line about checked drawings (OW-35)', () => {
  it('is left out when no question has a drawing, and the count of right answers stays', () => {
    render(<AssessmentPage title="X" items={[item]} />);
    expect(screen.queryByTestId('lrn-parts')).toBeNull();
    expect(screen.queryByText(/Checked drawings/)).toBeNull();
    expect(screen.getByTestId('lrn-count').textContent).toBe('0 of 1 right so far');
  });
  it('counts only the questions with a drawing when there is one', () => {
    render(<AssessmentPage title="X" items={[item, drawnItem]} />);
    expect(screen.getByTestId('lrn-parts').textContent).toBe('Correct answer sets 0/2 · Checked drawings 0/1');
  });
});

describe('the address of a problem on the drawing board (OW-17)', () => {
  const openAt = (query: string) => {
    window.location.hash = '#/lab/X01/experiment' + query;
    return render(<CaseLab cases={[drawnWorked]}><p>normal Experiment</p></CaseLab>);
  };
  it('the link on a problem names it with problem=, and that address opens the problem', () => {
    const page = render(<SolvePage title="X" problems={[drawnWorked]} />);
    const href = screen.getByRole('link', { name: 'Open this case in Experiment' }).getAttribute('href')!;
    expect(href).toBe('#/lab/X01/experiment?problem=X01-W2');
    page.unmount();
    openAt(href.slice(href.indexOf('?')));
    expect(screen.getByRole('heading', { name: 'Construct this case' })).toBeTruthy();
    expect(screen.queryByText('normal Experiment')).toBeNull();
  });
  it.each([['an old link with the problem id in case=', '?case=X01-W2'], ['an unknown problem', '?problem=X01-W9'], ['no problem', '']])('%s opens the normal Experiment', (_name, query) => {
    openAt(query);
    expect(screen.getByText('normal Experiment')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Construct this case' })).toBeNull();
  });
});
