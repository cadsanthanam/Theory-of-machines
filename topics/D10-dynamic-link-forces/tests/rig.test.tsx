// @vitest-environment jsdom
// The labels of the linkage on a phone and on a wide stage, what the three activities show before and after the learner acts, the hints of a
// question and each section of the lesson drawing itself. Expected numbers are those of the reference solutions.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import Lab from '../Lab';
import { ACTIVITIES, lesson } from '../lesson';
import { metadata } from '../topic';
import { LINKAGE_BARS, SUPPORTS, Scene, bodyPose, bodyStages, linkagePose, svgBox } from '../Rig';
import type { SceneProps } from '../Rig';
import { TryLinkage } from '../TryLinkage';
import { DEG, LINKS_MM, N_PER_SQUARE, PRESETS, STAGES, appliedCouples, freeBodies, inertiaArrows, paramsOf, pinArrows, poseOf, queryOf, sig } from '../view';
import type { Activity, Box as Stage, Settings } from '../view';

afterEach(() => { cleanup(); resetGearProblems(); vi.unstubAllGlobals(); });

interface Box { name: string; x0: number; x1: number; y0: number; y1: number }
/** Label boxes in screen pixels for a drawing `px` wide. A letter of a 13 px label is at most 8 px wide on average. */
function labels(stage: Stage, px: number, scene: Omit<SceneProps, 'box' | 'u'>): { boxes: Box[]; height: number } {
  const box = svgBox(stage), u = box.width / px;
  const { container } = render(<svg><Scene {...scene} box={box} u={u} /></svg>);
  const boxes = [...container.querySelectorAll('text')].map((t): Box => {
    const sub = t.querySelector('tspan')?.textContent?.length ?? 0, all = t.textContent!.length;
    const w = (t.hasAttribute('data-note') ? 7 : 8) * (all - sub) + 6 * sub, x = (Number(t.getAttribute('x')) - box.x) / u, y = (Number(t.getAttribute('y')) - box.y) / u;
    const left = t.hasAttribute('data-note') ? x : x - w / 2;
    return { name: t.textContent!, x0: left, x1: left + w, y0: y - 10, y1: y + 2 };
  });
  cleanup();
  return { boxes, height: box.height / u };
}
function apart({ boxes, height }: { boxes: Box[]; height: number }, width: number, where: string) {
  for (const b of boxes) {
    expect(b.x0, `${b.name} left, ${where}`).toBeGreaterThanOrEqual(-1); expect(b.x1, `${b.name} right, ${where}`).toBeLessThanOrEqual(width + 1);
    expect(b.y0, `${b.name} top, ${where}`).toBeGreaterThanOrEqual(-2); expect(b.y1, `${b.name} bottom, ${where}`).toBeLessThanOrEqual(height + 1);
  }
  boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => expect(a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1, `${a.name} on ${b.name}, ${where}`).toBe(false)));
}

/** The drawing of the Experiment for one activity, as TryLinkage draws it after the learner has acted. */
function experiment(activity: Activity, s: Settings): Omit<SceneProps, 'box' | 'u'> {
  const p = paramsOf(s), q = queryOf(p, s.thetaDeg * DEG), n = N_PER_SQUARE[activity];
  const at = poseOf(q);
  return { pose: activity === 2 ? { ...linkagePose(q), G3: at.G3, G4: at.G4 } : linkagePose(q), bars: LINKAGE_BARS, supports: SUPPORTS, crankCircleMm: LINKS_MM.crank, notes: ['100 rad/s, load 1.5 N·m'],
    arrows: [...pinArrows(q, n), ...(activity === 2 ? inertiaArrows(q, n) : [])], couples: appliedCouples(q, p) };
}

describe('labels of the linkage', () => {
  const angles = [0, 45, 90, 135, 180, 240, 300, 330];
  for (const px of [270, 320, 500]) it(`stay inside the drawing and apart at ${px} px`, () => {
    for (const activity of [1, 2, 3] as const) for (const thetaDeg of angles) {
      const s: Settings = { ...PRESETS[activity], thetaDeg, speedRadS: PRESETS[activity].speedRadS };
      const drawn = labels(STAGES[activity], px, experiment(activity, s));
      expect(drawn.boxes.length).toBeGreaterThanOrEqual(8);
      apart(drawn, px, `activity ${activity} at ${thetaDeg}° on ${px} px`);
    }
  });
  it('stay apart in the three free-body diagrams on a phone', () => {
    const p = paramsOf(PRESETS[2]), q = queryOf(p, 90 * DEG), at = poseOf(q), bodies = freeBodies(q, p, 10), stages = bodyStages(bodies, at);
    bodies.forEach((b, i) => {
      const scene = { pose: bodyPose(b, at), bars: [{ name: b.key, from: b.points[0]!, to: b.points[b.points.length - 1]! }], arrows: b.forces, couples: b.couples };
      apart(labels(stages[i]!, 270, scene), 270, b.key);
    });
    expect(new Set(stages.map((s) => `${s.width}×${s.height}`)).size).toBe(1);
  });
});

const open = (search = '') => render(createElement(MemoryRouter, { initialEntries: ['/lab/D10/experiment' + search] }, createElement(TryLinkage)));
const experimentBox = () => screen.getByTestId('d10-experiment');
const drawing = () => screen.getByTestId('d10-linkage');
const says = () => screen.getByTestId('d10-says').textContent;
const drawn = (key: string) => drawing().querySelector(`[data-arrow=${key}]`);
const size = (key: string) => Number(drawn(key)!.getAttribute('data-size'));
const more = () => { const d = document.querySelector('.d10-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };
const tab = (n: Activity) => screen.getByRole('button', { name: new RegExp(`^${n}\\. ${ACTIVITIES[n].title}`) });
const toActivity = (n: Activity) => fireEvent.click(tab(n));
const angleBox = () => screen.getByTestId('d10-angle').querySelector('input[type=text]') as HTMLInputElement;
const type = (v: string) => fireEvent.change(angleBox(), { target: { value: v } });

describe('the three activities', () => {
  it('starts with the linkage and its load only: no force, no torque value and nothing said', () => {
    open();
    expect(experimentBox().getAttribute('data-angle')).toBe('90');
    expect(drawing().querySelectorAll('[data-arrow]')).toHaveLength(0);
    expect([...drawing().querySelectorAll('[data-couple]')].map((c) => [c.getAttribute('data-couple'), c.getAttribute('data-sense')])).toEqual([['M4', 'clockwise']]);
    expect(drawing().getAttribute('aria-label')).toContain('not drawn yet');
    expect(says()).toBe('');
    expect(screen.queryByTestId('d10-torque')).toBeNull();
    // Nothing on the page gives the answer away, More included.
    more();
    expect(experimentBox().textContent).not.toMatch(/21\.7|0\.541|52\.5|0\.913/);
    fireEvent.click(screen.getByRole('radio', { name: ACTIVITIES[1].options[0]! }));
    expect(document.body.textContent).not.toMatch(/Right\.|Not quite|correct answer/);
    expect(says()).toBe('');
  });
  it('turns slowly: the pin forces, the torque and the three free-body diagrams', () => {
    open();
    fireEvent.click(screen.getByTestId('d10-slow'));
    expect([sig(size('F12')), sig(size('F32')), sig(size('F43')), sig(size('F14'))]).toEqual(['21.7', '21.7', '21.7', '21.7']);
    expect(says()).toBe('Every pin carries the same 21.7 N, and the crank needs 0.541 N·m.');
    expect(screen.getByTestId('d10-key').textContent).toContain('Torque on the crank: 0.541 N·m counter-clockwise');
    more();
    expect(screen.getByTestId('d10-bodies').querySelectorAll('svg[role=img]')).toHaveLength(3);
    expect(screen.getByTestId('d10-two-ways').textContent).toContain('0.361');
    fireEvent.click(screen.getByTestId('d10-upright'));
    expect(drawing().querySelector('[data-gravity]')).not.toBeNull();
    expect(says()).toMatch(/^At 90°, the crank needs /);
  });
  it('moves the cursor by 1° and 0.1° from the keyboard and keeps the last picture for an unusable entry', () => {
    open();
    const area = screen.getByTestId('d10-cursor-area');
    expect(screen.queryByTestId('d10-angle')).toBeNull();
    fireEvent.keyDown(area, { key: 'ArrowRight' });
    expect(experimentBox().getAttribute('data-angle')).toBe('91');
    fireEvent.keyDown(area, { key: 'ArrowLeft', shiftKey: true });
    expect(experimentBox().getAttribute('data-angle')).toBe('90.9');
    more();
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Crank angle θ₂ slider' }), { key: 'ArrowRight' });
    expect(experimentBox().getAttribute('data-angle')).toBe('91.9');
    type('400');
    expect(screen.getByText('Use from 0 to 360.')).toBeTruthy();
    expect(experimentBox().getAttribute('data-angle')).toBe('91.9');
    type('abc');
    expect(screen.getByText('Enter a number.')).toBeTruthy();
    fireEvent.click(screen.getByTestId('d10-reset'));
    expect(angleBox().value).toBe('90');
  });
  it('runs two speeds and compares them, naming what changed', () => {
    open();
    toActivity(2);
    expect(drawing().querySelectorAll('[data-arrow]')).toHaveLength(0);
    fireEvent.click(screen.getByTestId('d10-run'));
    expect(says()).toBe('At 100 rad/s the crank needs 0.913 N·m, and the pin at A carries 52.5 N.');
    fireEvent.click(screen.getByRole('radio', { name: '10 rad/s' }));
    expect(says()).toBe('Ten times the speed, a hundred times the torque: 0.00913 N·m at 10 rad/s, 0.913 N·m at 100 rad/s.');
    expect(screen.getByTestId('d10-runs').textContent).toContain('Only the crank speed changed: 100 rad/s before, 10 rad/s now.');
    expect(screen.getByTestId('d10-runs').querySelectorAll('tbody tr')).toHaveLength(2);
    more();
    fireEvent.click(screen.getByTestId('d10-inertia'));
    expect(drawn('inertia3')).not.toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: '100 rad/s' }));
    fireEvent.click(screen.getByTestId('d10-load'));
    expect(screen.getByTestId('d10-two-ways').textContent).toContain('1.45 N·m');
    toActivity(3);
    toActivity(2);
    expect(screen.queryByTestId('d10-runs')).toBeNull();
  });
  it('draws the torque curve only when Play is pressed, and keeps the numbers of the turn until the turn is seen or guessed', () => {
    open();
    toActivity(3);
    expect(screen.getByTestId('d10-waiting')).toBeTruthy();
    more();
    expect(screen.queryByTestId('d10-table')).toBeNull();
    act(() => { fireEvent.click(screen.getByTestId('d10-play')); });
    expect(screen.getByTestId('d10-torque')).toBeTruthy();
    expect(screen.getByTestId('d10-play').textContent).toBe('Pause');
    expect(screen.getByTestId('d10-cursor').textContent).toContain('the crank');
    expect(screen.queryByTestId('d10-turn-numbers')).toBeNull();
    expect(screen.queryByTestId('d10-table')).toBeNull();
    expect(screen.getByRole('slider', { name: 'Cursor on the curve (degrees)' })).toBeTruthy();
    expect(says()).toBe('');
  });
});

/** Animation frames under the test's hand: each one a quarter of a second after the last. */
function clock() {
  const queue: FrameRequestCallback[] = [];
  let now = 0;
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => queue.push(cb));
  vi.stubGlobal('cancelAnimationFrame', () => {});
  return (seconds: number) => { for (let i = 0; i <= 4 * seconds; i++) act(() => { now += 250; queue.splice(0).forEach((cb) => cb(now)); }); };
}
const guess = (n: Activity, option = 0) => fireEvent.click(screen.getByRole('radio', { name: ACTIVITIES[n].options[option]! }));
const further = () => screen.queryByTestId('d10-further');
const why = () => screen.queryByText('Why?');

// The guess is never required: what answers it appears after the guess, or after the deed it is about, and never before both.
describe('what answers a guess', () => {
  for (const n of [1, 2, 3] as const) it(`activity ${n}: absent on entry, there after a guess alone`, () => {
    open();
    toActivity(n);
    more();
    expect(further()).toBeNull();
    expect(why()).toBeNull();
    expect(screen.queryByTestId('d10-turn-numbers')).toBeNull();
    expect(screen.getByTestId('d10-until').textContent).toContain('after your guess, or once you ');
    guess(n);
    expect(further()!.textContent).toBe(ACTIVITIES[n].more);
    expect(why()).not.toBeNull();
    expect(screen.queryByTestId('d10-until')).toBeNull();
    if (n === 3) expect(screen.getByTestId('d10-turn-numbers').textContent).toContain('1.81 N·m');
    // A guess is not the deed: nothing is drawn or said on the stage.
    expect(drawing().querySelectorAll('[data-arrow]')).toHaveLength(0);
    expect(says()).toBe('');
  });
  it('activity 1: there once the slow turn is chosen, with no guess', () => {
    open();
    fireEvent.click(screen.getByTestId('d10-slow'));
    more();
    expect(further()).not.toBeNull();
    expect(why()).not.toBeNull();
  });
  it('activity 2: there once two different speeds have run, with no guess; one speed does not show the ratio', () => {
    open();
    toActivity(2);
    fireEvent.click(screen.getByTestId('d10-run'));
    more();
    expect(further()).toBeNull();
    expect(why()).toBeNull();
    // The values of the one run are there.
    expect(screen.getByTestId('d10-two-ways').textContent).toContain('0.913');
    expect(experimentBox().textContent).not.toMatch(/hundred times/);
    fireEvent.click(screen.getByRole('radio', { name: '10 rad/s' }));
    expect(further()).not.toBeNull();
    expect(why()).not.toBeNull();
  });
  it('activity 3: there once one full turn has played, with no guess', () => {
    const run = clock();
    open();
    toActivity(3);
    fireEvent.click(screen.getByTestId('d10-play'));
    more();
    run(4);
    expect(further()).toBeNull();
    expect(screen.queryByTestId('d10-turn-numbers')).toBeNull();
    expect(says()).toBe('');
    run(5);
    expect(says()).toContain('Over a whole turn the two balance.');
    expect(further()).not.toBeNull();
    expect(screen.getByTestId('d10-turn-numbers').textContent).toContain('0.000 N·m');
    expect(screen.getByTestId('d10-table').querySelectorAll('tbody tr')).toHaveLength(13);
    fireEvent.click(screen.getByTestId('d10-reset'));
    expect(further()).toBeNull();
  });
});

const angleNow = () => experimentBox().getAttribute('data-angle');
const undoButton = () => screen.getByTestId('d10-undo') as HTMLButtonElement;
const undo = () => fireEvent.click(undoButton());

describe('the mark of an activity explored', () => {
  const marked = () => ([1, 2, 3] as const).map((n) => tab(n).textContent!.includes('(explored)'));
  it('is set by each activity’s own action, not by a guess, and stays after a reset', () => {
    const run = clock();
    open();
    guess(1);
    expect(marked()).toEqual([false, false, false]);
    fireEvent.click(screen.getByTestId('d10-slow'));
    expect(marked()).toEqual([true, false, false]);
    toActivity(2);
    fireEvent.click(screen.getByTestId('d10-run'));
    expect(marked()).toEqual([true, false, false]);
    fireEvent.click(screen.getByRole('radio', { name: '10 rad/s' }));
    expect(marked()).toEqual([true, true, false]);
    toActivity(3);
    fireEvent.click(screen.getByTestId('d10-play'));
    run(4);
    expect(marked()).toEqual([true, true, false]);
    run(5);
    expect(marked()).toEqual([true, true, true]);
    fireEvent.click(screen.getByTestId('d10-reset'));
    toActivity(1);
    expect(marked()).toEqual([true, true, true]);
  });
});

describe('Undo', () => {
  it('goes back through the cursor steps and the changes of the case, one at a time', () => {
    open();
    more();
    expect(undoButton().disabled).toBe(true);
    const area = screen.getByTestId('d10-cursor-area');
    fireEvent.keyDown(area, { key: 'ArrowRight' });
    fireEvent.keyDown(area, { key: 'ArrowRight' });
    fireEvent.click(screen.getByTestId('d10-slow'));
    fireEvent.click(screen.getByTestId('d10-upright'));
    expect([angleNow(), drawing().querySelector('[data-gravity]') !== null]).toEqual(['92', true]);
    undo();
    expect(drawing().querySelector('[data-gravity]')).toBeNull();
    undo();
    expect(drawing().querySelectorAll('[data-arrow]')).toHaveLength(0);
    expect(says()).toBe('');
    undo();
    expect(angleNow()).toBe('91');
    undo();
    expect([angleNow(), angleBox().value]).toEqual(['90', '90']);
    expect(undoButton().disabled).toBe(true);
  });
  it('takes a typed number and a held key as one step each, and keeps nothing of an unusable entry', () => {
    open();
    more();
    fireEvent.focus(angleBox());
    for (const v of ['1', '12', '123']) type(v);
    type('abc');
    expect(angleNow()).toBe('123');
    undo();
    expect([angleNow(), angleBox().value]).toEqual(['90', '90']);
    expect(undoButton().disabled).toBe(true);
    const area = screen.getByTestId('d10-cursor-area');
    fireEvent.keyDown(area, { key: 'ArrowRight' });
    for (let i = 0; i < 3; i++) fireEvent.keyDown(area, { key: 'ArrowRight', repeat: true });
    expect(angleNow()).toBe('94');
    undo();
    expect(angleNow()).toBe('90');
    expect(undoButton().disabled).toBe(true);
  });
  it('brings back what Reset this cleared, holds 30 steps, and starts empty in another activity', () => {
    open();
    toActivity(2);
    fireEvent.click(screen.getByTestId('d10-run'));
    fireEvent.click(screen.getByRole('radio', { name: '10 rad/s' }));
    fireEvent.click(screen.getByTestId('d10-reset'));
    expect(screen.queryByTestId('d10-runs')).toBeNull();
    more();
    undo();
    expect(screen.getByTestId('d10-runs').textContent).toContain('100 rad/s before, 10 rad/s now');
    undo();
    expect(says()).toBe('At 100 rad/s the crank needs 0.913 N·m, and the pin at A carries 52.5 N.');
    undo();
    expect(screen.queryByTestId('d10-runs')).toBeNull();
    expect(undoButton().disabled).toBe(true);
    const area = screen.getByTestId('d10-cursor-area');
    for (let i = 0; i < 35; i++) fireEvent.keyDown(area, { key: 'ArrowRight' });
    for (let i = 0; i < 30; i++) undo();
    expect(angleNow()).toBe('95');
    expect(undoButton().disabled).toBe(true);
    fireEvent.keyDown(area, { key: 'ArrowRight' });
    toActivity(1);
    more();
    expect(undoButton().disabled).toBe(true);
  });
});

describe('the values the model uses', () => {
  const values = () => screen.getByTestId('d10-inputs').textContent!;
  it('are listed in More of each activity, from entry, and follow the case', () => {
    open();
    for (const n of [1, 2, 3] as const) {
      toActivity(n);
      more();
      expect(values(), `activity ${n}`).toContain('30, 60, 70, 80 mm');
    }
    toActivity(2);
    more();
    expect(values()).toContain('Load couple M₄ on the rockernone');
    fireEvent.click(screen.getByTestId('d10-load'));
    expect(values()).toContain('1.5 N·m clockwise');
  });
});

describe('the pin forces at the three speeds', () => {
  const table = () => screen.queryByTestId('d10-speed-pins');
  it('are absent on entry and after one run, and there once a second speed has run', () => {
    open();
    toActivity(2);
    more();
    expect(table()).toBeNull();
    fireEvent.click(screen.getByTestId('d10-run'));
    expect(table()).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: '10 rad/s' }));
    expect(table()!.querySelectorAll('tbody tr')).toHaveLength(3);
    expect(table()!.textContent).toContain('crank at 90°');
    fireEvent.click(screen.getByTestId('d10-load'));
    expect(table()!.querySelector('caption')!.textContent).toContain('with the load');
  });
  it('are there after a guess and one run; a guess alone draws no numbers', () => {
    open();
    toActivity(2);
    more();
    guess(2);
    expect(table()).toBeNull();
    fireEvent.click(screen.getByTestId('d10-run'));
    expect(table()).not.toBeNull();
  });
});

describe('the table at every degree', () => {
  it('waits with the other numbers of the turn and is worked out when opened', () => {
    open();
    toActivity(3);
    more();
    expect(screen.queryByTestId('d10-every-degree')).toBeNull();
    guess(3);
    const whole = screen.getByTestId('d10-every-degree') as HTMLDetailsElement;
    expect(screen.queryByTestId('d10-fine-table')).toBeNull();
    whole.open = true;
    fireEvent(whole, new Event('toggle'));
    expect(screen.getByTestId('d10-fine-table').querySelectorAll('tbody tr')).toHaveLength(361);
  });
});

describe('a case opened from a solved problem', () => {
  it('is set and drawn, says where it came from, and Reset this returns to the start of the activity', () => {
    open('?case=P002');
    expect(tab(2).getAttribute('aria-current')).toBe('step');
    expect(drawing().querySelector('[data-gravity]')).not.toBeNull();
    expect(says()).toBe('At 10 rad/s the crank holds back with 0.0142 N·m, and the pin at A carries 1.17 N.');
    expect(screen.getByTestId('d10-start').textContent).toContain('Opened from Worked example 2.');
    // Opening a case is not exploring the activity.
    expect(tab(2).textContent).not.toContain('(explored)');
    fireEvent.click(screen.getByTestId('d10-reset'));
    expect(screen.getByTestId('d10-start').textContent).toBe(ACTIVITIES[2].start);
    expect(drawing().querySelectorAll('[data-arrow]')).toHaveLength(0);
  });
  it('opens the slow case in the first activity with its guess unanswered until Turn slowly', () => {
    open('?case=P005');
    expect(screen.getByTestId('d10-start').textContent).toContain('Opened from Worked example 3.');
    expect(says()).toBe('');
    expect(drawing().querySelectorAll('[data-arrow]')).toHaveLength(0);
    // A guess is not the deed, here as in the activity opened by itself: it opens the words of More only.
    more();
    expect(further()).toBeNull();
    guess(1);
    expect(further()).not.toBeNull();
    expect(says()).toBe('');
    fireEvent.click(screen.getByTestId('d10-slow'));
    expect(says()).toBe('Every pin carries the same 21.7 N, and the crank needs 0.541 N·m.');
    expect(drawing().querySelectorAll('[data-arrow]').length).toBeGreaterThan(0);
  });
  it('opens nothing for another address', () => {
    open('?case=P003');
    expect(tab(1).getAttribute('aria-current')).toBe('step');
    expect(says()).toBe('');
  });
  it('is linked from the worked examples, and from the practice problem only once its answers are out', async () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    for (const id of ['P001', 'P002', 'P005']) expect(screen.getByTestId('d10-open-' + id).getAttribute('href')).toBe('/lab/D10/experiment?case=' + id);
    const card = screen.getByTestId('gear-D10-P006');
    expect(within(card).queryByTestId('d10-open-P006')).toBeNull();
    const boxes = card.querySelectorAll('input[type=text]');
    boxes.forEach((box) => fireEvent.change(box, { target: { value: '1' } }));
    fireEvent.click(within(card).getByTestId('gear-check'));
    expect(within(card).queryByTestId('d10-open-P006')).toBeNull();
    fireEvent.click(within(card).getByTestId('gear-solution-button'));
    await waitFor(() => expect(within(card).getByTestId('d10-open-P006').getAttribute('href')).toBe('/lab/D10/experiment?case=P006'));
    fireEvent.click(within(card).getByTestId('gear-solution-button'));
    await waitFor(() => expect(within(card).queryByTestId('d10-open-P006')).toBeNull());
    fireEvent.change(boxes[0]!, { target: { value: '0.769' } });
    fireEvent.change(boxes[1]!, { target: { value: '25.1' } });
    fireEvent.click(within(card).getByTestId('gear-check'));
    await waitFor(() => expect(within(card).getByTestId('d10-open-P006')).toBeTruthy());
  });
});

describe('the rocker stops of activity 1', () => {
  it('are reached exactly by their own buttons, so the stop sentence appears at both', () => {
    open();
    fireEvent.click(screen.getByTestId('d10-slow'));
    more();
    const stops = screen.getByRole('group', { name: 'Crank angles where the rocker stops' });
    expect([...stops.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Rocker stop at 48.19°', 'Rocker stop at 240°']);
    for (const [name, at] of [['Rocker stop at 48.19°', '48.19'], ['Rocker stop at 240°', '240']] as const) {
      fireEvent.click(screen.getByRole('button', { name }));
      expect(angleBox().value).toBe(at);
      expect(says()).toContain('the crank needs 0 N·m.');
      expect(says()).toContain('The rocker stops here and turns back.');
    }
  });
});

describe('the Overview', () => {
  it('asks its question without answering its guess, and does not repeat what the page prints by itself', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'intro' })));
    const text = lesson.overview.paragraphs.join(' ');
    expect(text).not.toMatch(/torque|over a turn|square of|Time:|By the end|In Four-bar acceleration/);
    expect(metadata.objectives.map((o) => o.title).join(' ')).not.toMatch(/torque changes over/);
  });
});

describe('the plots of the written pages', () => {
  it('have their values in a table: torque against speed, and torque over a turn', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'concepts' })));
    const rows = (key: string) => [...document.querySelector(`[data-figure=${key}]`)!.querySelectorAll('tbody tr')].map((r) => [...r.children].map((c) => c.textContent));
    expect(rows('torque-speed')).toHaveLength(11);
    expect(rows('torque-speed')).toContainEqual(['100', '0.913']);
    expect(rows('turn')).toHaveLength(13);
    expect(rows('turn')).toContainEqual(['90', '0.913']);
  });
});

describe('the hints of a question', () => {
  it('appear only after a wrong check, one at a time, and the full solution follows the last', async () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'assessment' })));
    const card = screen.getByTestId('gear-D10-P105');
    expect(within(card).queryByTestId('d10-hint')).toBeNull();
    for (const box of card.querySelectorAll('input[type=text]')) fireEvent.change(box, { target: { value: '12345' } });
    fireEvent.click(within(card).getByTestId('gear-check'));
    await waitFor(() => expect(within(card).getByTestId('d10-hint').textContent).toBe('Show a hint'));
    expect(within(card).queryByTestId('d10-full-solution')).toBeNull();
    fireEvent.click(within(card).getByTestId('d10-hint'));
    while (within(card).queryByTestId('d10-hint')) fireEvent.click(within(card).getByTestId('d10-hint'));
    expect(within(card).getByTestId('d10-full-solution')).toBeTruthy();
  });
  it('are offered straight away, one at a time, on a practice problem', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    const card = screen.getByTestId('gear-D10-P003');
    expect(within(card).queryByTestId('gear-hint-button')).toBeNull();
    fireEvent.click(within(card).getByTestId('d10-hint'));
    expect(within(card).getByTestId('d10-hints').querySelectorAll('li')).toHaveLength(1);
  });
  it('leave the diagrams of a worked example closed and without sizes', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    const card = screen.getByTestId('gear-D10-P001'), diagrams = within(card).getByTestId('d10-worked-diagrams') as HTMLDetailsElement;
    expect(diagrams.open).toBe(false);
    for (const svg of diagrams.querySelectorAll('svg[role=img]')) expect(svg.getAttribute('aria-label')).not.toMatch(/\d+(\.\d+)? N/);
    expect(diagrams.querySelector('.d10-key')).toBeNull();
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
    for (const svg of container.querySelectorAll('svg[role=img]')) expect(svg.getAttribute('aria-label')!.length).toBeGreaterThan(30);
  });
  it('draws every figure of the lesson', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'concepts' })));
    for (const key of ['accelerations', 'inertia', 'three-diagrams', 'order', 'power', 'torque-speed', 'turn', 'frame']) expect(document.querySelector(`[data-figure=${key}]`), key).not.toBeNull();
  });
});
