// @vitest-environment jsdom
// The screens of D08: the three activities, the case opened from a solved problem, the drawing kit and its marking, and each section
// drawing itself. Forces and angles are those of the manuscript; the numbers themselves are checked against the reference elsewhere.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import { drawnProblem, resetDrawings } from '../Kit';
import { sideBox, viewPoint } from '../Rig';
import type { KitCase, Work } from '../Kit';
import file from '../draft/fixtures.json';
import { CASES, paramsOf, practice } from '../content';
import type { Params } from '../model';
import { coverOf, constructionOf, endView, labelRoom, placeBeside, placeByDots, presetCase, radians, sideView, surfaceRooms, withBalancesAt } from '../view';
import type { LabelBox, Point } from '../view';
import Lab from '../Lab';

afterEach(() => { cleanup(); resetGearProblems(); resetDrawings(); vi.unstubAllGlobals(); });
type Section = 'intro' | 'concepts' | 'experiment' | 'solve' | 'assessment' | 'summary';
const open = (section: Section, search = '') => render(createElement(MemoryRouter, { initialEntries: ['/lab/D08/' + section + search] }, createElement(Lab, { section })));
const click = (id: string, inside: HTMLElement = document.body) => fireEvent.click(within(inside).getByTestId(id));
const text = (id: string) => screen.getByTestId(id).textContent;
const says = () => text('d08-says');
const slider = () => screen.getByTestId('d08-angle') as HTMLInputElement;
const commitAt = (deg: number) => { fireEvent.change(slider(), { target: { value: String(deg) } }); fireEvent.pointerUp(slider()); };
const plane = (name: 'In plane L' | 'In plane M') => fireEvent.click(screen.getByRole('radio', { name }));
const activity = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const polygon = () => screen.getByTestId('d08-polygon');
const guess = (name: string) => fireEvent.click(screen.getByRole('radio', { name }));
const room = () => screen.getByTestId('d08-experiment');
const has = (id: string) => screen.queryByTestId(id) !== null;
/** Everything the experiment says, in words on screen or for a screen reader; drawing coordinates are not words. */
const readable = () => [room().textContent, ...[...room().querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label'))].join(' ');
const reducedMotion = () => vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), addEventListener() {}, removeEventListener() {} }));

describe('activity 1, balanced at rest', () => {
  it('starts on the knife edges with a closed force polygon, stays put on Release and shakes on Play', () => {
    open('experiment');
    expect(screen.getByTestId('d08-side').getAttribute('aria-label')).toBe('Side view of the shaft. The shaft rests on two level knife edges and does not turn. Its masses: 1.0 kg at 0°, 200 mm along; 1.0 kg at 180°, 600 mm along.');
    expect(screen.getByTestId('d08-side').querySelectorAll('[data-support=knife]')).toHaveLength(2);
    expect(screen.getByTestId('d08-side').querySelector('[data-force]')).toBeNull();
    expect(polygon().getAttribute('aria-label')).toBe('Force polygon, on the shaft, head to tail: 100 kg·mm, 100 kg·mm. It closes.');
    expect(says()).toBe('');
    click('d08-release');
    expect(says()).toBe('The shaft stays where it is put.');
    expect(screen.queryByTestId('d08-done')).toBeNull();
    click('d08-play');
    expect(says()).toBe('Spinning at 900 rev/min, each bearing is pushed 444 N, in opposite directions.');
    expect(screen.getByTestId('d08-side').querySelectorAll('[data-force]')).toHaveLength(2);
    expect(screen.getByTestId('d08-side').querySelectorAll('[data-support=bearings]')).toHaveLength(2);
    expect(text('d08-play')).toBe('Pause');
    expect(text('d08-badge')).toBe('Shown slowed: the real shaft turns at 900 rev/min.');
    expect(text('d08-done')).toContain('A closed force polygon does not mean a quiet shaft.');
    expect(text('d08-more-pair')).toContain('355 N·m');
    click('d08-reset');
    expect([says(), screen.queryByTestId('d08-done')]).toEqual(['', null]);
  });
  it('turns the shaft to a typed rotor angle and in steps of 5 degrees', () => {
    open('experiment');
    click('d08-release');
    click('d08-play');
    click('d08-play');
    fireEvent.change(screen.getByTestId('d08-rotor').querySelector('input[type=text]')!, { target: { value: '90' } });
    expect(screen.getByTestId('d08-end').getAttribute('aria-label')).toBe('End view from the right-hand end. Shaft turned 90°. Bearing A is pushed 444 N toward 90°, bearing B 444 N toward 270°.');
    click('d08-forward');
    expect(screen.getByTestId('d08-end').getAttribute('data-phi')).toBe('95.00');
  });
});

describe('activity 2, one plane is not enough', () => {
  it('adds the one mass in plane L, and the couple polygon stays open', () => {
    open('experiment');
    activity('2. One plane only');
    expect(says()).toBe('The bearings feel 490 N and 398 N.');
    click('d08-balance');
    expect(text('d08-added')).toBe('A mass of 0.167 kg is now in plane L, 125 mm from the axis, at 155°.');
    expect(says()).toBe('The mass is in plane L. Press Play to spin the shaft.');
    expect(screen.queryByTestId('d08-done')).toBeNull();
    click('d08-play');
    expect(says()).toBe('The shaft no longer rolls on knife edges, but at 900 rev/min each bearing is still pushed 406 N, in opposite directions.');
    expect(text('d08-before')).toBe('Before: 490 N at A and 398 N at B. With the mass in plane L: 406 N at A and 406 N at B.');
    expect(text('d08-done')).toContain('removes the force, not the couple');
    expect(polygon().querySelectorAll('[data-arrow=mass]')).toHaveLength(3);
    expect(polygon().querySelector('[data-total]')).not.toBeNull();
    expect(screen.getByTestId('d08-other').getAttribute('aria-label')).toContain('It closes.');
  });
});

describe('activity 3, two planes', () => {
  const toThird = () => { open('experiment'); activity('3. Two planes'); plane('In plane M'); };
  it('says what the bearings feel after each committed angle, and marks each polygon when it closes', () => {
    toThird();
    expect(says()).toBe('The bearings feel 1080 N and 403 N.');
    expect(polygon().getAttribute('data-testid')).toBe('d08-polygon');
    expect(polygon().getAttribute('aria-label')).toContain('Couple polygon about plane L');
    fireEvent.change(slider(), { target: { value: '44' } });
    expect(says()).toBe('The bearings feel 1080 N and 403 N.'); // a drag is not committed until it is released
    fireEvent.pointerUp(slider());
    expect(polygon().querySelector('[data-closed]')!.textContent).toBe('closed');
    expect(screen.queryByTestId('d08-done')).toBeNull();
    plane('In plane L');
    expect(polygon().getAttribute('aria-label')).toContain('Force polygon');
    commitAt(208);
    expect(says()).toBe('The bearings feel 2.33 N and 3.40 N, against 490 N and 398 N before. Both polygons close.');
    expect(polygon().querySelector('[data-closed]')).not.toBeNull();
    expect(text('d08-done')).toContain('quieten both bearings');
    expect(text('d08-before')).toBe('Before balancing: 490 N at A and 398 N at B. With both balance masses as set: 2.33 N at A and 3.40 N at B.');
  });
  it('moves by 1 degree with an arrow key and 10 with Shift, wrapping round', () => {
    toThird();
    fireEvent.keyDown(slider(), { key: 'ArrowLeft', shiftKey: true });
    expect(slider().value).toBe('350');
    fireEvent.keyDown(slider(), { key: 'ArrowRight' });
    expect(slider().value).toBe('351');
    expect(says()).toBe('The bearings feel 1080 N and 403 N.');
    fireEvent.keyUp(slider(), { key: 'ArrowRight' });
    expect(says()).not.toBe('The bearings feel 1080 N and 403 N.');
    expect(slider().getAttribute('aria-valuetext')).toBe('351 degrees');
  });
  it('counts as explored after ten committed angles', () => {
    toThird();
    for (let a = 1; a < 10; a += 1) commitAt(a * 10);
    expect(screen.queryByTestId('d08-done')).toBeNull();
    commitAt(100);
    expect(screen.getByTestId('d08-done')).toBeTruthy();
  });
  it('lists the near-best settings and the exact balance under More', () => {
    toThird();
    commitAt(10);
    expect(text('d08-exact')).toContain('0.571 kg');
    expect(screen.getByTestId('d08-near').querySelectorAll('tbody tr')).toHaveLength(6);
    expect(text('d08-settings')).toContain('L 208° with M 44°');
  });
  it('with reduced motion offers no Play in the third activity and no turning in the first', () => {
    reducedMotion();
    open('experiment');
    expect(text('d08-play')).toBe('Run');
    click('d08-release');
    expect(says()).toBe('The shaft stays where it is put.');
    click('d08-play');
    expect(text('d08-play')).toBe('Run');
    expect(says()).toContain('444 N');
    activity('3. Two planes');
    expect(screen.queryByTestId('d08-play')).toBeNull();
  });
});

describe('what answers a guess waits for the guess or the action', () => {
  const ORDER = 'Turn the balance mass in plane M until the couple polygon closes, then the one in plane L until the force polygon closes.';
  const NEUTRAL = 'Turn the balance masses in planes L and M until both polygons close.';
  const pairAnswers = () => [has('d08-more-pair'), has('d08-other'), room().textContent!.includes('444 N'), room().textContent!.includes('Couple polygon total')];

  it('stands above the drawing it is about', () => {
    open('experiment');
    const picked = screen.getByRole('radio', { name: 'the bearings will feel nothing' });
    expect(picked.compareDocumentPosition(screen.getByTestId('d08-side')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it('activity 1 says nothing of the bearings until a guess or Play, and keeps it once shown', () => {
    open('experiment');
    expect(pairAnswers()).toEqual([false, false, false, false]);
    expect(has('d08-state')).toBe(false);
    click('d08-release');
    expect(pairAnswers()).toEqual([false, false, false, false]);
    guess('the bearings will feel nothing');
    expect(pairAnswers()).toEqual([true, true, true, true]);
    click('d08-reset');
    expect(pairAnswers()).toEqual([false, false, false, false]);
    click('d08-play');
    click('d08-release'); // back on the knife edges: what was seen stays
    expect(pairAnswers()).toEqual([true, true, true, true]);
  });
  it('activity 2 draws and says no force on the mass in plane L until the shaft is spun', () => {
    open('experiment');
    activity('2. One plane only');
    click('d08-balance');
    expect(says()).toBe('The mass is in plane L. Press Play to spin the shaft.');
    for (const view of ['d08-side', 'd08-end']) expect(screen.getByTestId(view).querySelector('[data-force]')).toBeNull();
    expect([has('d08-before'), has('d08-more-one')]).toEqual([false, false]);
    expect(readable()).not.toContain('406');
    click('d08-play');
    expect(says()).toContain('406 N');
    expect(screen.getByTestId('d08-side').querySelectorAll('[data-force]')).toHaveLength(2);
    expect([has('d08-before'), has('d08-more-one')]).toEqual([true, true]);
  });
  it('activity 2 shows them at once to a learner who has guessed', () => {
    open('experiment');
    activity('2. One plane only');
    guess('quiet');
    expect(readable()).not.toContain('406');
    click('d08-balance');
    expect(says()).toContain('406 N');
    expect([has('d08-before'), has('d08-more-one')]).toEqual([true, true]);
  });
  it('activity 2 names the run control that reduced motion shows', () => {
    reducedMotion();
    open('experiment');
    activity('2. One plane only');
    click('d08-balance');
    expect(says()).toBe('The mass is in plane L. Press Run to spin the shaft.');
  });
  it('activity 3 gives the order of the two masses after a guess or a turned mass', () => {
    open('experiment');
    activity('3. Two planes');
    expect(text('d08-instruction')).toBe(NEUTRAL);
    expect([has('d08-exact'), has('d08-near')]).toEqual([false, false]);
    guess('either one');
    expect(text('d08-instruction')).toBe(ORDER);
    expect([has('d08-exact'), has('d08-near')]).toEqual([true, true]);
    click('d08-reset');
    expect(text('d08-instruction')).toBe(NEUTRAL);
    plane('In plane M');
    expect(text('d08-instruction')).toBe(NEUTRAL); // picking a mass gives no order; turning it does
    commitAt(10);
    expect(text('d08-instruction')).toBe(ORDER);
    expect(has('d08-exact')).toBe(true);
  });
  // The couple polygon of the second activity: its open gap says the running shaft still shakes.
  const gapShown = () => [has('d08-polygon'), has('d08-more-one'), readable().includes('Couple polygon about plane L'), readable().includes('Couple polygon total'), readable().includes('36590')];
  const WAITS = 'The couple polygon appears here once you make your guess, or balance in plane L and press Play.';
  it('activity 2 shows no couple polygon or total on entry, nor after Balance in L alone', () => {
    open('experiment');
    activity('2. One plane only');
    expect(gapShown()).toEqual([false, false, false, false, false]);
    expect(text('d08-wait')).toBe(WAITS);
    click('d08-balance');
    expect(gapShown()).toEqual([false, false, false, false, false]);
    expect(text('d08-wait')).toBe(WAITS);
  });
  it('activity 2 shows the couple polygon after a guess', () => {
    open('experiment');
    activity('2. One plane only');
    guess('still shaking');
    expect(has('d08-wait')).toBe(false);
    expect(polygon().getAttribute('aria-label')).toContain('It does not close');
    expect([has('d08-more-one'), readable().includes('Couple polygon total'), readable().includes('36590')]).toEqual([true, true, true]);
  });
  it('activity 2 shows the couple polygon after Play, and holds it again after Reset', () => {
    open('experiment');
    activity('2. One plane only');
    click('d08-play'); // before the mass is in plane L this is not the action the guess is about
    expect(has('d08-polygon')).toBe(false);
    click('d08-balance');
    click('d08-play');
    expect(polygon().getAttribute('aria-label')).toContain('It does not close');
    expect([has('d08-wait'), has('d08-more-one')]).toEqual([false, true]);
    click('d08-reset');
    expect(gapShown()).toEqual([false, false, false, false, false]);
  });
  // The third activity: which plane is selected, and what is drawn of either polygon.
  const radios = () => ['In plane L', 'In plane M'].map((name) => (screen.getByRole('radio', { name }) as HTMLInputElement).checked);
  const drawn = () => [has('d08-polygon'), has('d08-other'), has('d08-angle'), has('d08-drag'), /polygon about plane L|Force polygon, on the shaft|balance arrow|Couple polygon total/.test(readable())];
  const nothing = () => { expect(radios()).toEqual([false, false]); expect(drawn()).toEqual([false, false, false, false, false]); };
  it('activity 3 favours neither plane on entry', () => {
    open('experiment');
    activity('3. Two planes');
    nothing();
    expect(text('d08-wait')).toBe('The arrow diagram appears here once you pick the balance mass to turn, or make your guess.');
    // The two planes are listed in the order of the guess and of the shaft, L first.
    expect(screen.getAllByRole('radio', { name: /^In plane/ }).map((r) => (r as HTMLInputElement).value)).toEqual(['l', 'm']);
  });
  it('activity 3 starts on plane M once a guess is made, and waits again after Reset', () => {
    open('experiment');
    activity('3. Two planes');
    guess('the L mass');
    expect(radios()).toEqual([false, true]);
    expect(drawn()).toEqual([true, true, true, true, true]);
    expect(polygon().getAttribute('aria-label')).toContain('Couple polygon about plane L');
    click('d08-reset');
    nothing();
  });
  it.each([['In plane L', 'Force polygon', [true, false]], ['In plane M', 'Couple polygon', [false, true]]] as const)('activity 3 shows the diagram of the mass the learner picks: %s', (name, diagram, checked) => {
    open('experiment');
    activity('3. Two planes');
    plane(name);
    expect(radios()).toEqual(checked);
    expect(has('d08-wait')).toBe(false);
    expect(polygon().getAttribute('aria-label')).toContain(diagram);
    expect([has('d08-angle'), has('d08-drag'), has('d08-other')]).toEqual([true, true, true]);
    commitAt(10);
    expect(radios()).toEqual(checked);
    expect(says()).not.toBe('The bearings feel 1080 N and 403 N.');
  });
  it('the Overview asks the guess of the third activity, which the page above it does not answer', () => {
    open('intro');
    const page = document.body.textContent!;
    expect(page).toContain('Which would you set first: the mass in L, the mass in M, or either one?');
    expect(page).toContain('The third activity will test it.');
    expect(page).not.toContain('balancing in plane L alone');
    // Nothing on the page gives the order: which polygon is drawn first.
    expect(page).not.toMatch(/then the force polygon|couple polygon first/i);
  });
});

describe('numbers that leave out the balance masses say so', () => {
  it('heads the table and the totals, and drops the sentence about the shaft without them', () => {
    open('experiment');
    activity('2. One plane only');
    expect(text('d08-state')).toContain('This shaft rolls on knife edges');
    expect(screen.getByTestId('d08-masses').querySelector('caption')).toBeNull();
    click('d08-balance');
    click('d08-play');
    expect(has('d08-state')).toBe(false);
    expect(screen.getByTestId('d08-masses').querySelector('caption')!.textContent).toBe('Without the balance mass');
    expect(room().textContent).toContain('Unbalance U, without the balance mass');
    expect(room().textContent).toContain('Couple polygon total U_z about L, without the balance mass');
    activity('3. Two planes');
    expect(has('d08-state')).toBe(false);
    expect(room().textContent).toContain('Unbalance U, without the balance masses');
  });
});

describe('the labels of the turning shaft on a narrow screen', () => {
  const LAB = (['P001', 'P003', 'P005', 'P008'] as const).map((id) => paramsOf(CASES[id].masses, CASES[id]));
  const shafts: readonly Params[] = [presetCase(), ...LAB];
  const inside = (a: LabelBox, b: LabelBox) => a.x0 >= b.x0 - 1e-6 && a.x1 <= b.x1 + 1e-6 && a.y0 >= b.y0 - 1e-6 && a.y1 <= b.y1 + 1e-6;
  /** Places the labels of these dots and lists those that meet another label or a dot, or leave the frame. */
  const wrong = (dots: readonly { x: number; y: number; r: number; label: string }[], u: number, bounds: LabelBox) => {
    const spots = placeByDots(dots, dots.map((d) => d.label), u, bounds, []);
    const boxes = dots.map((d, i) => labelRoom(spots[i]![0], spots[i]![1], d.label, u));
    return boxes.flatMap((a, i) => [
      ...boxes.slice(0, i).filter((b) => coverOf(a, b) > 0).map(() => `${dots[i]!.label} over another label`),
      ...dots.filter((d) => coverOf(a, { x0: d.x - d.r, x1: d.x + d.r, y0: d.y - d.r, y1: d.y + d.r }) > 1e-6).map((d) => `${dots[i]!.label} over the dot of ${d.label}`),
      ...(inside(a, bounds) ? [] : [`${dots[i]!.label} outside`]),
    ]);
  };
  it.each([250, 320, 700])('cover nothing and stay inside the side view at %i px of drawing', (px) => {
    for (const shaft of shafts) for (const [l, m] of [[0, 0], [44, 208], [90, 270], [180, 120]]) for (let phi = 0; phi < 360; phi += 30) {
      const d = sideView(withBalancesAt(l!, m!, shaft), radians(phi)), box = sideBox(withBalancesAt(l!, m!, shaft)), u = (box.x1 - box.x0) / px;
      const dots = [...d.masses, ...d.balance.map((b) => ({ ...b, label: `${b.plane} ${b.label}` }))].map((q) => ({ x: q.zMm, y: -q.yMm, r: Math.max(5 * u, q.dotMm), label: q.label }));
      expect(wrong(dots, u, { x0: box.x0, x1: box.x1, y0: -d.rimMm - 44 * u, y1: d.rimMm + 26 * u })).toEqual([]);
    }
  });
  it.each([250, 320, 400])('cover nothing and stay inside the end view at %i px of drawing', (px) => {
    for (const shaft of shafts) for (const [l, m] of [[0, 0], [44, 208], [90, 270]]) for (let phi = 0; phi < 360; phi += 30) {
      const d = endView(withBalancesAt(l!, m!, shaft), radians(phi)), half = 1.35 * d.rimMm, u = (2 * half) / px;
      const dots = [...d.masses, ...d.balance].map((q) => ({ x: q.xMm, y: -q.yMm, r: Math.max(5 * u, q.dotMm), label: q.label }));
      expect(wrong(dots, u, { x0: -half, x1: half, y0: -half, y1: half })).toEqual([]);
    }
  });
});

describe('the labels of a drawing surface', () => {
  const rooms = (drawn: readonly (readonly [number, number])[], px: number) => {
    const half = 120, u = (2 * half) / px;
    let head: Point = [0, 0];
    const arrows = drawn.map(([length, angle]) => {
      const from = head;
      head = [from[0] + length * Math.cos(radians(angle)), from[1] + length * Math.sin(radians(angle))];
      return { from: [from[0], -from[1]] as Point, to: [head[0], -head[1]] as Point };
    });
    const lines = [...arrows, { from: arrows[arrows.length - 1]!.to, to: [0, 0] as Point }];
    const texts = [...arrows.map((_, i) => String(i + 1)), 'closing side'], fixed = surfaceRooms(half, u, '10 units = 10 000 kg·mm²');
    const at = placeBeside(lines, texts, fixed, u, { x0: -half, x1: half, y0: -half, y1: half });
    return { fixed, labels: texts.map((text, i) => labelRoom(at[i]![0], at[i]![1], text, u, 12)) };
  };
  it('cover each other in none of many drawings', () => {
    let seed = 11;
    const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let n = 0; n < 300; n++) {
      const drawn = [0, 1, 2].map(() => [20 + 40 * next(), 360 * next()] as const);
      const { fixed, labels } = rooms(drawn, [248, 318, 400][n % 3]!);
      const meeting = labels.flatMap((a, i) => [...labels.slice(i + 1), ...fixed].filter((b) => coverOf(a, b) > 0).map(() => i));
      expect(meeting, `drawing ${n}: ${drawn.map(([l, a]) => `${l.toFixed(0)} at ${a.toFixed(0)}`).join(', ')}`).toEqual([]);
    }
  });
});

describe('a pointer on a drawing', () => {
  it('starts no text selection on the drawing surface, and leaves the focus there', () => {
    open('solve');
    const surface = within(screen.getByTestId('gear-D08-P006')).getByTestId('d08-surface');
    expect(fireEvent.pointerDown(surface)).toBe(false); // false: the default action was stopped
    expect(document.activeElement).toBe(surface);
    expect(surface.hasAttribute('data-pointed')).toBe(true);
    fireEvent.keyDown(surface, { key: 'ArrowUp' });
    expect(surface.hasAttribute('data-pointed')).toBe(false);
  });
  it('starts none on the balance mass of the third activity', () => {
    open('experiment');
    activity('3. Two planes');
    plane('In plane M');
    expect(fireEvent.pointerDown(screen.getByTestId('d08-drag'))).toBe(false);
  });
  it('is placed in the viewBox from inside the border of the drawing, not from its bounding box', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    for (const side of ['left', 'top', 'right', 'bottom']) { svg.style.setProperty(`border-${side}-width`, '1px'); svg.style.setProperty(`border-${side}-style`, 'solid'); }
    svg.getBoundingClientRect = () => ({ left: 100, top: 50, width: 242, height: 242 }) as DOMRect;
    document.body.append(svg);
    // 240 pixels inside the border for 240 units: the unit point (-120, -120) is one pixel in from the corner of the box.
    expect(viewPoint(svg, 101, 51, [-120, -120, 240, 240])).toEqual([-120, -120]);
    expect(viewPoint(svg, 341, 291, [-120, -120, 240, 240])).toEqual([120, 120]);
    expect(viewPoint(svg, 311, 81, [-120, -120, 240, 240])).toEqual([90, -90]);
    svg.remove();
  });
});

describe('a case opened from a solved problem', () => {
  it.each(['P001', 'P003', 'P005', 'P008'])('%s opens before the action', (id) => {
    open('experiment', '?case=' + id);
    expect(screen.queryByRole('navigation', { name: 'Activities' })).toBeNull();
    expect(text('d08-instruction')).toBe('Turn the balance masses in planes L and M until both polygons close.');
    expect(text('d08-wait')).toBe('The arrow diagram appears here once you pick the balance mass to turn.');
    expect(screen.queryByTestId('d08-polygon')).toBeNull();
    expect(screen.queryByTestId('d08-exact')).toBeNull();
    expect(screen.queryByTestId('d08-angle')).toBeNull();
  });
  it('puts the masses of worked problem 1 on the shaft, at its own speed, in the third activity', () => {
    open('experiment', '?case=P001');
    expect(text('d08-case')).toContain('Worked example 1: Four masses, by parts');
    expect(screen.queryByRole('navigation', { name: 'Activities' })).toBeNull();
    expect(text('d08-badge')).toBe('Shown slowed: the real shaft turns at 600 rev/min.');
    // It opens before the action: no plane is chosen for the learner, no polygon is drawn and the exact balance waits.
    expect(text('d08-instruction')).toBe('Turn the balance masses in planes L and M until both polygons close.');
    expect(text('d08-wait')).toBe('The arrow diagram appears here once you pick the balance mass to turn.');
    expect(screen.queryByTestId('d08-polygon')).toBeNull();
    expect(screen.queryByTestId('d08-exact')).toBeNull();
    expect(screen.queryByTestId('d08-angle')).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: 'In plane M' }));
    expect(polygon().querySelectorAll('[data-arrow=mass]')).toHaveLength(4);
    expect(screen.queryByTestId('d08-exact')).toBeNull();
    const before = says();
    commitAt(90);
    expect(says()).not.toBe(before);
    expect(text('d08-instruction')).toContain('in plane M until the couple polygon closes');
    expect(screen.getByTestId('d08-exact').textContent).toMatch(/^The exact balance is /);
  });
  it('calls a practice case by the heading of its card', () => {
    open('experiment', '?case=P005');
    expect(text('d08-case')).toContain('Practice 1: Three masses, by parts');
  });
  it('is linked from worked problems 1 and 3 at once, and from practice 1 only after a right answer or the solution', async () => {
    open('solve');
    expect(screen.getByTestId('d08-open-P001').getAttribute('href')).toBe('/lab/D08/experiment?case=P001');
    expect(screen.getByTestId('d08-open-P003').getAttribute('href')).toBe('/lab/D08/experiment?case=P003');
    expect(screen.queryByTestId('d08-open-P005')).toBeNull();
    expect(screen.queryByTestId('d08-open-P008')).toBeNull();
    const q = screen.getByTestId('gear-D08-P005');
    ['0.740', '249.9', '0.451', '36.9', '548', '334'].forEach((v, i) => fireEvent.change(q.querySelectorAll('.gear-field input[type=text]')[i]!, { target: { value: v } }));
    click('gear-check', q);
    expect(within(q).getByTestId('gear-result').textContent).toContain('Right.');
    await vi.waitFor(() => expect(screen.getByTestId('d08-open-P005').getAttribute('href')).toBe('/lab/D08/experiment?case=P005'));
  });
});

describe('the drawing kit', () => {
  const card = (id: string) => screen.getByTestId('gear-' + id);
  const arrow = (q: HTMLElement, angle: number, length: number) => {
    fireEvent.change(within(q).getByTestId('d08-draw-angle'), { target: { value: String(angle) } });
    fireEvent.change(within(q).getByTestId('d08-draw-length'), { target: { value: String(length) } });
    click('d08-place', q);
  };
  const tool = (q: HTMLElement, name: string) => fireEvent.click(within(within(q).getByRole('group', { name: 'Tools' })).getByRole('button', { name }));
  const side = (q: HTMLElement, from: number, to: number) => {
    tool(q, 'Closing side');
    fireEvent.change(within(q).getByTestId('d08-from'), { target: { value: String(from) } });
    fireEvent.change(within(q).getByTestId('d08-to'), { target: { value: String(to) } });
    click('d08-close', q);
    tool(q, 'Arrow');
  };
  const fill = (q: HTMLElement, rows: readonly (readonly number[])[]) => rows.forEach((row, i) => (['arm', 'mr', 'mrArm'] as const).forEach((key, k) =>
    fireEvent.change(within(q).getByTestId(`d08-cell-${i + 1}-${key}`), { target: { value: String(row[k]) } })));
  const typed = (q: HTMLElement, values: readonly string[]) => {
    values.forEach((v, i) => fireEvent.change(q.querySelectorAll('.gear-field input[type=text]')[i]!, { target: { value: v } }));
    click('gear-check', q);
    return within(q).getByTestId('gear-result').textContent!;
  };
  const TABLE_102 = [[100, 90, 9000], [250, 90, 22500], [500, 90, 45000]] as const;
  const couple102 = (q: HTMLElement) => { for (const [a, l] of [[30, 18], [150, 45], [270, 90]] as const) arrow(q, a, l); side(q, 0, 3); };
  const force102 = (q: HTMLElement) => { click('d08-tab-force', q); for (const a of [30, 150, 270]) arrow(q, a, 60); };
  const choose = (q: HTMLElement, group: RegExp, option: number) => fireEvent.click(within(within(q).getByRole('group', { name: group })).getAllByRole('radio')[option]!);
  const answer102 = (q: HTMLElement, couple: string, angle: string) => {
    choose(q, /force polygon close/, 0);
    choose(q, /couple polygon close/, 1);
    choose(q, /The shaft is/, 1);
    return typed(q, [couple, angle]);
  };

  it('does not mark a reading before there is a drawing', () => {
    open('assessment');
    expect(answer102(card('D08-P102'), '31500', '248.2')).toContain('Check your drawing first. Force polygon: Nothing is drawn yet.');
  });
  it('marks the readings of question 2 against the side the learner drew, without printing them', () => {
    open('assessment');
    const q = card('D08-P102');
    fill(q, TABLE_102);
    couple102(q);
    force102(q);
    click('d08-kit-check', q);
    expect(within(q).getByTestId('d08-kit-result').textContent).toContain('Your table and both polygons are right.');
    expect(within(q).queryByTestId('d08-kit-exact')).toBeNull(); // a question keeps the exact values for the right answer
    click('d08-tab-couple', q);
    tool(q, 'Measure');
    expect(within(q).getByTestId('d08-measure').textContent).toBe('Closing side: length 63.0 units, direction 248.2°.');
    const wrong = answer102(q, '33000', '248.2');
    expect(wrong).toContain('It does not match your side from the start to the last head. Read its length with the Measure tool');
    expect(wrong).not.toContain('63');
    const turned = answer102(q, '31500', '200');
    expect(turned).toContain('Read its direction with the Measure tool.');
    expect(turned).not.toContain('248');
    expect(answer102(q, '31500', '248.2')).toContain('Right.');
    expect(screen.getByTestId('gear-count').textContent).toBe('1 of 8 right so far');
  });
  it('checks the table first and then names the first arrow that is off, with three rungs of help', () => {
    open('assessment');
    const q = card('D08-P102'), result = () => within(q).getByTestId('d08-kit-result').textContent, rungs = () => within(q).getByTestId('d08-rungs').textContent;
    click('d08-kit-check', q);
    expect(result()).toBe('Table, mass 1, Arm (mm): fill this cell.');
    fill(q, TABLE_102);
    for (const [a, l] of [[30, 18], [150, 36], [270, 90]] as const) arrow(q, a, l);
    click('d08-kit-check', q);
    expect(result()).toBe('Couple polygon: Couple arrow 2 should be 45 units at 150°; yours is 36.0 units at 150.0°.');
    expect(q.querySelector('[data-faint]')).toBeNull();
    click('d08-kit-hint', q);
    expect(rungs()).toBe('Couple arrow 2 is the 0.6 kg mass: m r = 90 kg·mm, arm 250 mm, so m r × arm = 22500 kg·mm², 45 units at 150°.');
    click('d08-kit-hint', q);
    expect(q.querySelector('[data-highlight]')).not.toBeNull();
    expect(within(q).getByRole('button', { name: 'Arrow' }).getAttribute('data-hint')).toBe('true');
    click('d08-kit-hint', q);
    expect(q.querySelector('[data-faint]')).not.toBeNull();
    expect(within(q).getByTestId('d08-rungs').querySelectorAll('li')).toHaveLength(3);
  });
  it('builds both polygons of practice problem 2 and shows the exact values only for a drawing that passes', () => {
    open('solve');
    const q = card('D08-P006'), result = () => within(q).getByTestId('d08-kit-result').textContent;
    fill(q, [[100, 120, 12000], [350, 110, 38500], [550, 108, 59400]]);
    for (const [a, l] of [[70, 12], [190, 38.5], [310, 59.4]] as const) arrow(q, a, l);
    side(q, 3, 0);
    click('d08-tab-force', q);
    for (const [a, l] of [[70, 60], [190, 55], [310, 54]] as const) arrow(q, a, l);
    click('d08-kit-check', q);
    expect(result()).toContain('Force polygon: Add the M balance arrow to the force polygon before you close it.');
    expect(within(q).queryByTestId('d08-kit-exact')).toBeNull();
    arrow(q, 96.1, 29.4);
    side(q, 4, 0);
    click('d08-kit-check', q);
    expect(result()).toContain('Your table and both polygons are right.');
    expect(result()).toContain('Exact values from the model: U_z = 41140 kg·mm² at 276.1°');
    expect(typed(q, ['0.579', '273.4', '0.55', '96.1'])).toContain('It does not match your closing side');
    expect(typed(q, ['0.579', '273.4', '0.490', '96.1'])).toContain('Right.');
  });
  it('works out each balance mass with the radius of its own plane', () => {
    // Practice 2 with the two balance radii made different; the two m r are those of the reference.
    const g = CASES.P006, expected = (file.fixtures as unknown as { id: string; expected: Record<string, number> }[]).find((f) => f.id === 'D08-F29')!.expected;
    const params = { ...paramsOf(g.masses, g), correctionRadii: { lM: 0.1, mM: 0.2 } }, c = constructionOf(params, g.unitKgmm, g.unitKgmm2);
    const as = (t: { angleDeg: number; lengthU: number }) => ({ angleDeg: t.angleDeg, lengthU: t.lengthU });
    const drawing = (arrows: { angleDeg: number; lengthU: number }[]) => ({ past: [], now: { arrows, closing: { from: arrows.length, to: 0 } }, future: [] });
    const balanceM = { angleDeg: (expected.correctionAngleM! * 180) / Math.PI, lengthU: (expected.correctionM! * 1000) / g.unitKgmm };
    const work: Work = { couple: drawing(c.couple.map(as)), force: drawing([...c.force.map(as), balanceM]), table: c.rows.map((row) => [String(row.armMm), String(row.mr), String(row.mrArm)]) };
    const kit: KitCase = { c, params, masses: g.masses, planes: [g.planes[0], g.planes[1]], mode: 'balance' };
    const marked = drawnProblem(practice.find((p) => p.id === 'D08-P006')!, kit, work);
    const expectedOf = (id: string) => { const f = marked.fields.find((x) => x.id === id)!; return f.kind === 'number' ? f.expected : NaN; };
    expect(expectedOf('massM')).toBeCloseTo(expected.correctionM! / 0.2, 6);
    expect(expectedOf('massL')).toBeCloseTo(expected.correctionL! / 0.1, 6);
  });
  it('can be edited in the list, undone, redone and cleared', () => {
    open('assessment');
    const q = card('D08-P102'), arrows = () => q.querySelectorAll('[data-testid=d08-surface] [data-arrow=mass]').length;
    arrow(q, 0, 40);
    arrow(q, 90, 20);
    const length = within(q).getAllByLabelText('Length (units)', { selector: '.d08-row input' })[1]!;
    fireEvent.change(length, { target: { value: '30' } });
    fireEvent.blur(length);
    expect(q.querySelector('.d08-list')!.textContent).toContain('Arrow 2, from (40.0, 0.0)');
    expect((length as HTMLInputElement).value).toBe('30');
    click('d08-kit-undo', q);
    expect(arrows()).toBe(2);
    click('d08-kit-undo', q);
    expect(arrows()).toBe(1);
    click('d08-kit-redo', q);
    expect(arrows()).toBe(2);
    click('d08-tab-force', q);
    expect(arrows()).toBe(0);
    click('d08-tab-couple', q);
    click('d08-clear', q);
    expect(arrows()).toBe(2);
    click('d08-clear-yes', q);
    expect(arrows()).toBe(0);
  });
  it('places an arrow from the keyboard on the surface', () => {
    open('assessment');
    const q = card('D08-P102'), surface = within(q).getByTestId('d08-surface');
    for (let i = 0; i < 3; i++) fireEvent.keyDown(surface, { key: 'ArrowLeft', shiftKey: true });
    for (let i = 0; i < 18; i++) fireEvent.keyDown(surface, { key: 'ArrowUp' });
    fireEvent.keyDown(surface, { key: 'ArrowUp', shiftKey: true });
    fireEvent.keyDown(surface, { key: 'Enter' });
    expect(q.querySelector('.d08-list')!.textContent).toContain('Arrow 1, from (0.0, 0.0)');
    expect([...q.querySelectorAll('.d08-row input')].map((e) => (e as HTMLInputElement).value)).toEqual(['30', '14']);
  });
  it('draws worked problem 2 one step at a time', async () => {
    open('solve');
    const q = card('D08-P002'), drawing = () => within(q).getByTestId('d08-worked-drawing');
    const counts = () => [drawing().getAttribute('data-couple'), drawing().getAttribute('data-force'), q.querySelectorAll('[data-testid^=d08-worked] [data-arrow=closing]').length];
    expect(counts()).toEqual(['0', '0', 0]);
    for (let i = 0; i < 3; i++) click('gear-step', q);
    await vi.waitFor(() => expect(counts()).toEqual(['3', '0', 0]));
    for (let i = 0; i < 3; i++) click('gear-step', q);
    await vi.waitFor(() => expect(counts()).toEqual(['3', '4', 2]));
  });
});

describe('hints', () => {
  it('opens them one at a time, and the card offers no second hint button', () => {
    open('solve');
    const q = screen.getByTestId('gear-D08-P005');
    expect(within(q).queryByTestId('gear-hint-button')).toBeNull();
    click('d08-hint', q);
    expect(within(q).getByTestId('d08-hints').querySelectorAll('li')).toHaveLength(1);
    click('d08-hint', q);
    expect(within(q).getByTestId('d08-hints').querySelectorAll('li')).toHaveLength(2);
    expect(within(q).queryByTestId('d08-hint')).toBeNull();
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = open(section);
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.innerHTML).not.toMatch(/NaN|undefined|Infinity/);
  });
});
