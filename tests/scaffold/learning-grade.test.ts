import { describe, expect, it } from 'vitest';
import { feedback, markAll, markNumber, parseNumber, printAnswer, tolerance } from '../../src/shared/learning/grade';
import type { Field, NumberField } from '../../src/shared/learning/grade';

const f = (expected: number, decimals: number, extra: Partial<NumberField> = {}): NumberField => ({ kind: 'number', id: 'x', label: 'x', unit: 'm/s', expected, decimals, ...extra });

describe('parseNumber', () => {
  it('reads plain numbers, a comma mark and the true minus sign; refuses everything else', () => {
    expect(parseNumber('0.38')).toBe(0.38); expect(parseNumber(' -8.01 ')).toBe(-8.01); expect(parseNumber('\u22128,01')).toBe(-8.01); expect(parseNumber('1e3')).toBe(1000); expect(parseNumber('.5')).toBe(0.5);
    for (const s of ['', 'abc', '1 2', '1..2', '0.38 m/s', '--1', 'Infinity', 'NaN']) expect(parseNumber(s), s).toBeNull();
  });
});
describe('markNumber (KC4: 2 percent, or the printed digit)', () => {
  it('accepts within 2 percent, refuses beyond it', () => {
    const a = f(8.006, 2); // printed 8.01
    expect(markNumber('8.006', a)).toBe('right'); expect(markNumber('8.16', a)).toBe('right'); expect(markNumber('8.17', a)).toBe('wrong'); expect(markNumber('7.85', a)).toBe('right'); expect(markNumber('7.84', a)).toBe('wrong');
  });
  it('accepts the printed value even where 2 percent is finer than its last digit, and nothing a digit further', () => {
    const a = f(0.03991, 2); // printed 0.04; 2 percent is 0.0008, half a digit is 0.005
    expect(markNumber('0.04', a)).toBe('right'); expect(markNumber('0.035', a)).toBe('right'); expect(markNumber('0.03', a)).toBe('wrong'); expect(markNumber('0.05', a)).toBe('wrong');
  });
  it('the sign matters', () => { const a = f(-8.006, 2); expect(markNumber('-8.01', a)).toBe('right'); expect(markNumber('8.01', a)).toBe('wrong'); });
  it('reports an empty and a non-numeric entry separately', () => { expect(markNumber('', f(1, 1))).toBe('empty'); expect(markNumber('  ', f(1, 1))).toBe('empty'); expect(markNumber('one', f(1, 1))).toBe('not-a-number'); });
  it('a measured answer has 5 percent, an angle on a circle has its own absolute tolerance', () => {
    expect(markNumber('1.04', f(1, 2, { tol: 0.05 }))).toBe('right'); expect(markNumber('1.06', f(1, 2, { tol: 0.05 }))).toBe('wrong');
    const ang = f(75.14, 2, { abs: 2 }); expect(tolerance(ang)).toBe(2); expect(markNumber('77', ang)).toBe('right'); expect(markNumber('77.3', ang)).toBe('wrong'); expect(markNumber('90', ang)).toBe('wrong');
  });
});
describe('markAll and printAnswer', () => {
  const fields: Field[] = [f(0.377, 2), { kind: 'choice', id: 'c', label: 'c', options: ['toward', 'away'], answer: 1 }];
  it('is right only when every field is right; flags an empty field', () => {
    expect(markAll(['0.38', '1'], fields).allRight).toBe(true);
    expect(markAll(['0.38', '0'], fields)).toMatchObject({ allRight: false, anyEmpty: false });
    expect(markAll(['0.38', ''], fields)).toMatchObject({ allRight: false, anyEmpty: true });
  });
  it('prints the answer with its unit, or the right option', () => { expect(printAnswer(fields[0]!)).toBe('0.38 m/s'); expect(printAnswer(fields[1]!)).toBe('away'); });
});

describe('markNumber with a second right value (an angle that has two solutions in a turn)', () => {
  const a: NumberField = { kind: 'number', id: 'a', label: 'Angle', unit: '°', expected: 70.7, decimals: 1, abs: 2, also: [289.3] };
  it('accepts either, each within its own tolerance, and nothing between them', () => { expect(markNumber('70.7', a)).toBe('right'); expect(markNumber('289.3', a)).toBe('right'); expect(markNumber('291', a)).toBe('right'); expect(markNumber('290', a)).toBe('right'); expect(markNumber('180', a)).toBe('wrong'); expect(markNumber('292', a)).toBe('wrong'); });
});

describe('feedback: the authored slip first, a general sentence only where there is none', () => {
  const say = (field: Field, value: string, slip = 'Item slip.') => feedback([field], [value], markAll([value], [field]), slip);
  const speed = f(1.131, 3, { label: 'Speed' }), turn: NumberField = { ...f(-8, 2), label: 'Turning', unit: 'rad/s' };
  const pick: Field = { kind: 'choice', id: 'dir', label: 'Direction', options: ['a', 'b', 'c'], answer: 2 };
  it('gives the slip of the item for a wrong number or choice, with the name of the answer', () => { expect(say(speed, '1.5')).toBe('Speed · Item slip.'); expect(say(turn, '-9')).toBe('Turning · Item slip.'); expect(say(pick, '0')).toBe('Direction · Item slip.'); });
  it('prefers the slip of the option, then of the field, then of the item', () => {
    const own: Field = { ...pick, slip: 'Field slip.', slips: ['Option a slip.', '', ''] };
    expect(say(own, '0')).toBe('Direction · Option a slip.'); expect(say(own, '1')).toBe('Direction · Field slip.');
    expect(say({ ...speed, slip: 'Field slip.' }, '1.5')).toBe('Speed · Field slip.');
  });
  it('adds what the number itself gives away: a reversed sign, rev/min, or millimetres; and does not repeat a slip that says it', () => {
    expect(say(turn, '8')).toBe('Turning · Item slip. Check the sign. Distinguish a signed component from its magnitude.');
    expect(say(speed, '10.8')).toContain('Item slip. Check the conversion from rev/min'); expect(say(speed, '1131')).toContain('Item slip. Check metres and millimetres.');
    expect(say(speed, '10.8', 'Change rev/min to rad/s first.')).toBe('Speed · Change rev/min to rad/s first.');
    expect(say(turn, '8', 'A clockwise turn is negative.')).toBe('Turning · A clockwise turn is negative.');
  });
  it('falls back to a general sentence only when the item has no slip', () => { expect(say(speed, '1.5', '')).toContain('Check the magnitude in m/s.'); expect(say(pick, '0', '')).toContain('Check the positive direction'); expect(say(speed, '1.5')).not.toContain('Check the magnitude'); });
  it('answers the first wrong field, asks for a plain number, and is silent when all is right', () => {
    const fields = [speed, turn], values = ['1.131', '-9'];
    expect(feedback(fields, values, markAll(values, fields), 'Item slip.')).toBe('Turning · Item slip.');
    expect(say(speed, 'abc')).toBe('Speed · Enter the number without a unit.'); expect(say(speed, '1.131')).toBe('');
  });
});
