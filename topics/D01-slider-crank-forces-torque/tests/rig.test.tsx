// @vitest-environment jsdom
// The engine drawing's labels on a phone and on a wide stage, the steps of the three activities, the hints of a question and each section of
// the lesson drawing itself. Expected numbers come from draft/fixtures.json.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import { DEG } from '../../../src/shared/learning/authoring';
import file from '../draft/fixtures.json';
import Lab from '../Lab';
import { Engine, svgBox } from '../Rig';
import { TryEngine } from '../TryEngine';
import { ACTIVITIES } from '../lesson';
import { RIG, arrowsOf, fig, forcesOf, sig, stageOf } from '../view';
import type { Settings } from '../view';

afterEach(() => { cleanup(); resetGearProblems(); });
type Fixture = { id: string; expected: Record<string, { value: unknown }> };
const value = (id: string, key: string) => (file.fixtures as unknown as Fixture[]).find((c) => c.id === 'D01-' + id)!.expected[key]!.value as number;

interface Box { name: string; x0: number; x1: number; y0: number; y1: number }
/** Label boxes in screen pixels for a drawing `px` wide. A letter of the 13 px label is at most 8 px wide on average. */
function labels(s: Settings, px: number): { boxes: Box[]; height: number } {
  const stage = svgBox(stageOf(s)), u = stage.width / px, d = forcesOf(s);
  const { container } = render(<svg><Engine crankMm={s.crankMm} rodMm={s.rodMm} betaDeg={s.betaDeg} d={d} arrows={arrowsOf(s, d)} box={stage} u={u} arm /></svg>);
  const boxes = [...container.querySelectorAll('text')].map((t): Box => {
    const sub = t.querySelector('tspan')?.textContent?.length ?? 0, all = t.textContent!.length;
    const w = 8 * (all - sub) + 6 * sub, x = (Number(t.getAttribute('x')) - stage.x) / u, y = (Number(t.getAttribute('y')) - stage.y) / u;
    return { name: t.textContent!, x0: x - w / 2, x1: x + w / 2, y0: y - 10, y1: y + 2 };
  });
  cleanup();
  return { boxes, height: stage.height / u };
}

describe('labels of the engine drawing', () => {
  const cases: Settings[] = [0, 30, 60, 90, 135, 180, 225, 300].map((thetaDeg) => ({ ...RIG, thetaDeg }));
  cases.push({ ...RIG, speedRadS: 0, thetaDeg: 75 }, { ...RIG, speedRadS: 200, thetaDeg: 0 }, { ...RIG, betaDeg: 90, thetaDeg: 40 }, { ...RIG, betaDeg: -90, thetaDeg: 250 });
  for (const px of [280, 330, 470]) it(`stay inside the stage and apart at ${px} px`, () => {
    for (const s of cases) {
      const wide = s.betaDeg === 0, w = wide ? px : 270, { boxes, height } = labels(s, w), where = `${s.thetaDeg}° β${s.betaDeg} ω${s.speedRadS}`;
      expect(boxes.length).toBeGreaterThanOrEqual(3);
      for (const b of boxes) { expect(b.x0, `${b.name} ${where}`).toBeGreaterThanOrEqual(-1); expect(b.x1, `${b.name} ${where}`).toBeLessThanOrEqual(w + 1); expect(b.y0, `${b.name} ${where}`).toBeGreaterThanOrEqual(-1); expect(b.y1, `${b.name} ${where}`).toBeLessThanOrEqual(height + 1); }
      boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => expect(a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1, `${a.name} on ${b.name} at ${where}`).toBe(false)));
    }
  });
});

describe('the part of the rod force along the crank', () => {
  it('is drawn beside the crank, not on it, and a cut-out drawing names only the joints it shows', () => {
    const d = forcesOf(RIG, 30 * DEG), stage = { x: -45, y: -35, width: 140, height: 95 };
    const { container } = render(<svg><Engine crankMm={RIG.crankMm} rodMm={RIG.rodMm} betaDeg={0} d={d} arrows={arrowsOf(RIG, d)} box={svgBox(stage)} u={0.3} /></svg>);
    const at = (name: string) => Number(container.querySelector('[data-force=along] line')!.getAttribute(name));
    const crank = container.querySelector('[data-crank]')!, ax = Number(crank.getAttribute('x2')), ay = Number(crank.getAttribute('y2'));
    expect(Math.hypot(at('x1') - ax, at('y1') - ay)).toBeCloseTo(8 * 0.3, 6);
    expect([...container.querySelectorAll('[data-rig] > text:not([data-tag])')].map((t) => t.textContent)).toEqual(['O', 'A']);
  });
});

const open = () => render(createElement(MemoryRouter, null, createElement(TryEngine)));
const says = () => screen.getByTestId('d01-says').textContent;
const box = (id: string) => screen.getByTestId(id).querySelector('input[type=text]') as HTMLInputElement;
const type = (id: string, v: string) => fireEvent.change(box(id), { target: { value: v } });
const readout = () => [...screen.getByTestId('d01-readouts').querySelectorAll('dd')].map((dd) => dd.textContent);
const drawn = (key: string) => screen.getByTestId('d01-engine').querySelector(`[data-force=${key}]`);
const more = () => { const d = document.querySelector('.d01-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };
const toActivity = (n: 1 | 2 | 3) => fireEvent.click(screen.getByRole('button', { name: `${n}. ${ACTIVITIES[n].title}` }));
const N = (x: number) => `${sig(x)} N`;

describe('the three activities', () => {
  it('starts at rest at the extended stop: no torque, an unmarked guess and nothing said yet', () => {
    open();
    expect(screen.getByTestId('d01-experiment').getAttribute('data-angle')).toBe('0');
    expect(readout()).toEqual(['1200 N', '1200 N', '0 N', '0 N·m']);
    expect(screen.getByTestId('d01-state').textContent).toContain('cannot turn the shaft');
    expect(says()).toBe('');
    expect(screen.getByTestId('d01-badge').textContent).toBe('At rest: turned slowly by hand');
    fireEvent.click(screen.getByRole('radio', { name: 'About 75°' }));
    expect(document.body.textContent).not.toMatch(/Right\.|Not quite|correct answer/);
    expect(says()).toBe('');
  });
  it('turns the crank by hand to 90° and reads the reference numbers, and says what it saw at the folded stop', () => {
    open();
    type('d01-thetaDeg', '90');
    expect(readout()[3]).toBe(`${sig(-value('F1-090', 'dxDthetaM') * RIG.gasN)} N·m`);
    expect(says()).toBe('');
    type('d01-thetaDeg', '180');
    type('d01-thetaDeg', '90');
    expect(says()).toContain('largest near 75°');
    expect(says()).toContain('49.93 N·m');
    expect(drawn('across')!.getAttribute('data-newton')).toBe('1200.000');
    expect(screen.getByTestId('d01-engine').getAttribute('aria-label')).toContain('crank at 90°');
    more();
    expect(screen.getByTestId('d01-arm').textContent).toContain('crank radius');
    expect(screen.getByTestId('d01-table').querySelectorAll('tbody tr')).toHaveLength(361);
  });
  it('keeps the last usable picture when the angle typed is off the cursor or not a number', () => {
    open();
    type('d01-thetaDeg', '60');
    type('d01-thetaDeg', '270');
    expect(screen.getByTestId('d01-invalid').textContent).toContain('still show the previous values');
    expect(screen.getByTestId('d01-experiment').getAttribute('data-angle')).toBe('60');
    type('d01-thetaDeg', 'abc');
    expect(screen.getByText('Enter a number.')).toBeTruthy();
    fireEvent.click(screen.getByTestId('d01-reset'));
    expect(screen.queryByTestId('d01-invalid')).toBeNull();
    expect(box('d01-thetaDeg').value).toBe('0');
  });
  it('raises the speed in steps and compares with the step before', () => {
    open();
    fireEvent.click(screen.getByTestId('d01-next'));
    expect(readout()[0]).toBe('1200 N');
    expect(says()).toBe('');
    fireEvent.click(screen.getByRole('radio', { name: '100 rad/s' }));
    expect(readout()[0]).toBe(N(value('F8a', 'pistonEffortTowardShaftN')));
    fireEvent.click(screen.getByRole('radio', { name: '200 rad/s' }));
    expect(readout()[0]).toBe('−445.7 N');
    expect(screen.getByTestId('d01-state').textContent).toContain('being pulled');
    expect(screen.getByTestId('d01-compare').textContent).toContain(`100 rad/s before, 200 rad/s now. At 0° the piston effort was ${N(value('F8a', 'pistonEffortTowardShaftN'))}`);
    expect(screen.getByTestId('d01-torque').textContent).toContain('At 100 rad/s, before');
    expect(says()).toContain('It reverses at 170.8 rad/s (1631 rev/min).');
    more();
    fireEvent.click(screen.getByTestId('d01-check-1'));
    expect(readout()[0]).toBe('0 N');
    expect(screen.getByTestId('d01-state').textContent).toContain('Nothing is left for the crank');
    fireEvent.click(screen.getByTestId('d01-check-0.9'));
    expect(readout()[0]).toBe('228.0 N');
    expect(screen.getByTestId('d01-forces').textContent).toContain('Inertia force, on the piston');
  });
  it('stands the engine upright, shows the short form and takes every input of the model', () => {
    open();
    toActivity(3);
    expect(readout()[4]).toBe('170.8 rad/s (1631 rev/min)');
    fireEvent.click(screen.getByRole('radio', { name: 'Cylinder above the shaft' }));
    expect(readout()[4]).toContain(`${sig(value('F5b', 'reversalSpeedRadS'))} rad/s`);
    expect(drawn('weight')).not.toBeNull();
    expect(says()).toContain('rises to 171.3 rad/s');
    fireEvent.click(screen.getByTestId('d01-short'));
    expect(screen.getByTestId('d01-torque').textContent).toContain('Short form, approximate');
    more();
    expect(screen.getByTestId('d01-error')).toBeTruthy();
    type('d01-rodMm', '40');
    expect(screen.getByTestId('d01-invalid').textContent).toContain('The rod must be longer than the crank');
    type('d01-rodMm', '200');
    expect(screen.queryByTestId('d01-invalid')).toBeNull();
    expect(says()).toContain('You have changed the engine');
    type('d01-gasN', '-500');
    expect(drawn('gas')!.getAttribute('data-newton')).toBe('-500.000');
    fireEvent.click(screen.getByTestId('d01-reset'));
    expect(readout()[4]).toBe('170.8 rad/s (1631 rev/min)');
  });
});

describe('the hints of a question', () => {
  it('appear only after a wrong check, one at a time, and the full solution follows the last', async () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'assessment' })));
    const card = screen.getByTestId('gear-D01-P101');
    expect(within(card).queryByTestId('d01-hint')).toBeNull();
    const boxes = card.querySelectorAll('input[type=text]');
    fireEvent.change(boxes[0]!, { target: { value: '1480' } });
    fireEvent.change(boxes[1]!, { target: { value: fig(value('F13', 'pistonEffortTowardShaftN'), 0) } });
    fireEvent.click(within(card).getByTestId('gear-check'));
    await waitFor(() => expect(within(card).getByTestId('d01-hint').textContent).toBe('Show a hint'));
    expect(within(card).queryByTestId('d01-full-solution')).toBeNull();
    fireEvent.click(within(card).getByTestId('d01-hint'));
    fireEvent.click(within(card).getByTestId('d01-hint'));
    expect(within(card).getByTestId('d01-hints').querySelectorAll('ol')[0]!.querySelectorAll('li')).toHaveLength(2);
    expect(within(card).getByTestId('d01-full-solution')).toBeTruthy();
  });
  it('are offered straight away, one at a time, on a practice problem', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    const card = screen.getByTestId('gear-D01-P002');
    expect(within(card).queryByTestId('gear-hint-button')).toBeNull();
    fireEvent.click(within(card).getByTestId('d01-hint'));
    expect(within(card).getByTestId('d01-hints').querySelectorAll('li')).toHaveLength(1);
    expect(within(card).getByTestId('d01-hint').textContent).toBe('Show the next hint');
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
    for (const svg of container.querySelectorAll('svg[role=img]')) expect(svg.getAttribute('aria-label')!.length).toBeGreaterThan(30);
  });
  it('draws the arrows of the reference in the Overview engine', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'intro' })));
    const rod = document.querySelector('[data-figure=engine] [data-force=rod]')!;
    expect(Number(rod.getAttribute('data-newton'))).toBeCloseTo(value('F1-030', 'rodForceCompressionN'), 2);
    expect(forcesOf({ ...RIG, thetaDeg: 30 }).crankAngleRad).toBeCloseTo(30 * DEG, 9);
  });
});

describe('what answers a guess waits for the guess or the action', () => {
  const guess = () => fireEvent.click(within(screen.getByRole('group', { name: /My guess/ })).getAllByRole('radio')[0]!);
  const drawnTo = () => screen.getByTestId('d01-torque').querySelector('svg')!.getAttribute('aria-label')!;
  it('activity 1: the curve goes only as far as the crank has turned, and nothing under More gives the angle away', () => {
    const kept = () => { more(); return [screen.queryByTestId('d01-arm') !== null, screen.queryByTestId('d01-table') !== null, document.querySelector('.d01-more')!.textContent!.includes('Why?')]; };
    open();
    expect(kept()).toEqual([false, false, false]);
    expect(drawnTo()).toContain('as far as you have turned the crank, 0°');
    type('d01-thetaDeg', '40');
    type('d01-thetaDeg', '20');
    expect(drawnTo()).toContain('turned the crank, 40°');
    expect(kept()).toEqual([false, false, false]);
    expect(says()).toBe('');
    guess();
    expect(kept()).toEqual([true, true, true]);
    expect(drawnTo()).toContain('driving from 0° to 180°');
    expect(says()).toContain('largest near 75°');
    cleanup();
    open();
    type('d01-thetaDeg', '180');
    expect(kept()).toEqual([true, true, true]);
    expect(says()).toContain('largest near 75°');
  });
  it('activity 2: the reason, the check values and what was seen wait for a guess or a speed above zero', () => {
    const kept = () => { more(); return [document.querySelector('.d01-more')!.textContent!.includes('Why?'), document.querySelector('.d01-more')!.textContent!.includes('times the reversal speed:')]; };
    open();
    toActivity(2);
    expect(kept()).toEqual([false, false]);
    expect(says()).toBe('');
    guess();
    expect(kept()).toEqual([true, true]);
    cleanup();
    open();
    toActivity(2);
    fireEvent.click(screen.getByRole('radio', { name: '50 rad/s' }));
    expect(kept()).toEqual([true, true]);
    expect(says()).toContain('It reverses at');
  });
  it('activity 3: the reason and what was seen wait for a guess or for the cylinder above the shaft', () => {
    const kept = () => { more(); return document.querySelector('.d01-more')!.textContent!.includes('Why?'); };
    open();
    toActivity(3);
    expect(kept()).toBe(false);
    fireEvent.click(screen.getByTestId('d01-short'));
    expect([kept(), says()]).toEqual([false, '']);
    fireEvent.click(screen.getByRole('radio', { name: 'Cylinder below the shaft' }));
    expect([kept(), says()]).toEqual([false, '']);
    guess();
    expect(kept()).toBe(true);
    cleanup();
    open();
    toActivity(3);
    fireEvent.click(screen.getByRole('radio', { name: 'Cylinder above the shaft' }));
    expect(kept()).toBe(true);
    expect(says()).toContain('rises to 171.3 rad/s');
  });
});

/** Whether the first element comes before the second in the order of the page, which is the order a keyboard and a screen reader take. */
const before = (a: Element, b: Element) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
const playButton = () => screen.getByTestId('d01-play');
const slider = () => screen.getByTestId('d01-thetaDeg');

describe('the order of the page', () => {
  const narrow = () => vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
  afterEach(() => vi.unstubAllGlobals());
  it('on a wide screen has the drawing and the plot first, then what is seen, the buttons and the activity’s own control', () => {
    open();
    toActivity(2);
    const inOrder = [screen.getByTestId('d01-engine'), slider(), screen.getByTestId('d01-torque'), screen.getByTestId('d01-says'), playButton(), screen.getByRole('group', { name: 'Crank speed in steps' })];
    inOrder.slice(1).forEach((e, i) => expect(before(inOrder[i]!, e), String(i)).toBe(true));
  });
  it('on a narrow screen puts the controls that move the drawing under it, before the plot', () => {
    narrow();
    open();
    expect([before(screen.getByTestId('d01-engine'), slider()), before(slider(), playButton()), before(playButton(), screen.getByTestId('d01-key')), before(playButton(), screen.getByTestId('d01-torque'))]).toEqual([true, true, true, true]);
    for (const [n, name] of [[2, 'Crank speed in steps'], [3, 'How the engine stands']] as const) {
      toActivity(n);
      const control = screen.getByRole('group', { name });
      expect([before(screen.getByTestId('d01-engine'), control), before(control, slider()), before(screen.getByTestId('d01-says'), screen.getByTestId('d01-next'))]).toEqual([true, true, true]);
      expect(screen.getAllByTestId('d01-play')).toHaveLength(1);
      expect(screen.getAllByRole('group', { name })).toHaveLength(1);
    }
    fireEvent.click(screen.getByRole('radio', { name: 'Cylinder above the shaft' }));
    expect(readout()[4]).toContain('171.3 rad/s');
  });
});

describe('beside the controls', () => {
  const atCursor = () => screen.getByTestId('d01-at-cursor').textContent;
  it('says the value at the cursor when it changes', () => {
    open();
    expect(atCursor()).toBe('At 0°, crank torque 0 N·m.');
    type('d01-thetaDeg', '90');
    expect(atCursor()).toBe(`At 90°, crank torque ${sig(-value('F1-090', 'dxDthetaM') * RIG.gasN)} N·m.`);
  });
  it('gives the speed in rev/min under More in activity 3 too', () => {
    open();
    toActivity(3);
    more();
    expect(screen.getByTestId('d01-rpm').textContent).toBe('100.0 rad/s is 954.9 rev/min.');
  });
  it('names the extended stop at 360° on the torque plot, clear of the rise of the torque', () => {
    open();
    const names = [...screen.getByTestId('d01-torque').querySelectorAll('text')];
    const x = (words: string) => Number(names.find((t) => t.textContent === words)!.getAttribute('x'));
    expect(x('extended stop')).toBeGreaterThan(x('folded stop'));
  });
});

describe('what a finger can do', () => {
  it('lets the engine drawing scroll the page, since nothing on it is dragged', () => {
    open();
    expect(screen.getByTestId('d01-engine').getAttribute('class')).toContain('d01-still');
  });
});
