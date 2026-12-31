// @vitest-environment jsdom
// Shared written-section parts of the Gears topics: marking, feedback by slip, what is offered when, and the number control.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { AssessmentPage, SolvePage, resetGearProblems, shownAnswer } from '../../src/shared/gears/Problems';
import { QuickCheck } from '../../src/shared/gears/Reading';
import type { GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';

afterEach(() => { cleanup(); resetGearProblems(); });
const fields = [num('n', 'Speed', 'rev/min', -300, 1), choice('w', 'Way', ['same', 'opposite'], 1)];
const advice = { n: { slips: [{ value: 300, says: 'the sign is missing.' }], otherwise: 'multiply again.' }, w: ['outside teeth reverse the motion.', ''] };
const steps = ['First step.', 'Second step.'];
const item: GearProblem = { id: 'X-T1', kind: 'item', lo: 'LO1', prompt: 'Question text', fields, advice, slip: '', explanation: 'Because.', hint: 'Never shown here' };
const worked: GearProblem = { id: 'X-W1', kind: 'worked', prompt: 'Worked text', fields, methods: [{ name: 'S', steps }], slip: '', explanation: '' };
const practice: GearProblem = { ...item, id: 'X-P1', kind: 'practice', hint: 'A hint', methods: [{ name: 'S', steps }] };
const type = (text: string) => fireEvent.change(screen.getByLabelText(/Speed/), { target: { value: text } });
const check = () => fireEvent.click(screen.getByTestId('gear-check'));
const result = () => screen.getByTestId('gear-result').textContent;

describe('a question', () => {
  it('names the slip behind a wrong answer, credits a right one, and clears the marks on an edit', () => {
    render(<AssessmentPage items={[item]} />);
    check(); expect(result()).toBe('Fill in every answer, then check.');
    type('300'); fireEvent.click(screen.getByLabelText('same')); check();
    expect(result()).toBe('Not yet. Speed: the sign is missing.');
    type('−300'); expect(result()).toBe(''); check();
    expect(result()).toBe('Not yet. Way: outside teeth reverse the motion.');
    type('12'); check(); expect(result()).toBe('Not yet. Speed: multiply again.');
    type('−300'); fireEvent.click(screen.getByLabelText('opposite')); check();
    expect(result()).toBe('Right. Because.');
    expect(screen.getByTestId('gear-count').textContent).toBe('1 of 1 right so far');
    type('−301'); expect(screen.getByTestId('gear-count').textContent).toBe('0 of 1 right so far');
    expect(screen.queryByText('Hint')).toBeNull();
  });
  it('keeps the answers when the section is left and opened again', () => {
    const first = render(<AssessmentPage items={[item]} />); type('55'); first.unmount();
    render(<AssessmentPage items={[item]} />); expect((screen.getByLabelText(/Speed/) as HTMLInputElement).value).toBe('55');
  });
});
describe('worked example and practice', () => {
  it('shows one step at a time, and offers the practice solution only after a complete try', () => {
    render(<MemoryRouter><SolvePage topicId="G01" problems={[worked, practice]} /></MemoryRouter>);
    const w = within(screen.getByTestId('gear-X-W1'));
    expect(w.queryByText('First step.')).toBeNull();
    fireEvent.click(w.getByTestId('gear-step')); expect(w.getByText('First step.')).toBeTruthy(); expect(w.queryByText('Second step.')).toBeNull();
    fireEvent.click(w.getByTestId('gear-answers')); expect(w.getByText('−300.0 rev/min')).toBeTruthy();
    expect(screen.queryByTestId('gear-solution-button')).toBeNull();
    type('1'); check(); expect(screen.queryByTestId('gear-solution-button')).toBeNull();
    fireEvent.click(screen.getByLabelText('same')); check();
    fireEvent.click(screen.getByTestId('gear-solution-button')); expect(screen.getByTestId('gear-solution').children).toHaveLength(2);
  });
  it('prints an answer with a true minus sign and its unit', () => { expect(shownAnswer(fields[0]!)).toBe('−300.0 rev/min'); expect(shownAnswer(fields[1]!)).toBe('opposite'); });
});
it('a quick check answers each option with its own reply', () => {
  render(<QuickCheck task="T" options={['a', 'b']} answer={1} replies={['Slip a.', 'Right. b.']} />);
  fireEvent.click(screen.getByLabelText('a')); expect(screen.getByRole('status').textContent).toBe('Slip a.');
  fireEvent.click(screen.getByLabelText('b')); expect(screen.getByRole('status').textContent).toBe('Right. b.');
});
it('the number control keeps a wrong entry visible, tied to its message, and the slider writes the same value', () => {
  function Host() { const [t, set] = useState('18'); return <NumberControl label="Teeth" text={t} onText={set} min={12} max={60} step={1} error={t === '20.5' ? 'A whole number.' : undefined} />; }
  render(<Host />);
  const box = screen.getByRole('textbox') as HTMLInputElement, slider = screen.getByRole('slider') as HTMLInputElement;
  fireEvent.change(box, { target: { value: '20.5' } });
  expect(box.value).toBe('20.5'); expect(box.getAttribute('aria-invalid')).toBe('true');
  expect(document.getElementById(box.getAttribute('aria-describedby')!)!.textContent).toBe('A whole number.');
  fireEvent.change(slider, { target: { value: '30' } }); expect(box.value).toBe('30');
});
