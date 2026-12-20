// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AssessmentPage, SolvePage, resetLearningSession } from '../../src/shared/learning/Learning';
import type { Problem } from '../../src/shared/learning/types';

// Codex finding on PR 84: answers were lost when the learner opened another section and came back (master U8).
const num = { kind: 'number', id: 'v', label: 'Speed', unit: 'm/s', expected: 0.5, decimals: 2 } as const;
const item: Problem = { id: 'X-T1', kind: 'item', prompt: 'Find the speed.', fields: [num], hint: 'Use v = omega r.', slip: 'Check the radius.', explanation: 'Well done.' };
const worked: Problem = { id: 'X-W1', kind: 'worked', prompt: 'Worked.', fields: [num], methods: [{ name: 'By formula', steps: ['One.', 'Two.'] }], slip: 's', explanation: 'e' };
const practice: Problem = { ...item, id: 'X-P1', kind: 'practice' };

beforeEach(() => resetLearningSession());
afterEach(() => cleanup());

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
