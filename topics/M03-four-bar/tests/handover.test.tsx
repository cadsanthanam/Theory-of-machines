// @vitest-environment jsdom
// Audit A-19: the beam engine station's "Open the 2D experiment" link must land on the station's fixed link (the 80 mm frame),
// not on the Experiment's own opening case (the 60 mm link). The opening case is carried by the address (master U1's case envelope, `?case=<base64url JSON>`, on the
// Experiment route, master U1), not by memory: so it survives a reload and a new tab, and no other way into the Experiment inherits it.
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { RouterProvider, createMemoryRouter, useSearchParams } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Plant from '../Plant';
import { CASE_CAP, caseFor, encodeCase, experimentPathFor, lengthSets, linkName, openingFor, startCase, stationCase, stationExperimentPath } from '../experimentCase';
import { TryFourBar, inputOf } from '../TryFourBar';
import { roles, runOf } from '../model';
import { BEAM_MM, FRAME_MM, ROD_MM, START_CRANK, inputOf as stationInput } from '../station';

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); window.location.hash = ''; });

const EXPERIMENT = '/lab/M03/experiment', STATION = `${EXPERIMENT}?sub=plant`, FROM_STATION = stationExperimentPath();
const note = () => screen.queryByTestId('case-note');
const fixedLink = () => screen.getByLabelText('Fixed link') as HTMLSelectElement;
const shownOption = () => fixedLink().selectedOptions[0]!.textContent;
const ON_60 = 'Fixed link: 60 mm', ON_FRAME = `Fixed link: ${FRAME_MM} mm`;

/** The Experiment route as the app serves it: the Plant visit where `sub=plant` asks for it, otherwise the Experiment. Both are the real pages. */
function ExperimentRoute() {
  const [query] = useSearchParams();
  return query.get('sub') === 'plant' ? <Plant topicId="M03" /> : <TryFourBar />;
}
function openAt(...entries: string[]) {
  const router = createMemoryRouter([{ path: EXPERIMENT, element: <ExperimentRoute /> }, { path: '/lab/M03/concepts', element: <p>Concepts</p> }, { path: '/plant', element: <p>All stations</p> }], { initialEntries: entries });
  return { router, view: render(<RouterProvider router={router} />) };
}
const address = (router: ReturnType<typeof createMemoryRouter>) => router.state.location.pathname + router.state.location.search;
/** Go to an address (or back, with -1) the way a link or the Back button does, and let the page settle. */
const go = (router: ReturnType<typeof createMemoryRouter>, to: string | number) => act(async () => { await (typeof to === 'number' ? router.navigate(to) : router.navigate(to)); });
const stationLink = () => screen.getByRole('link', { name: 'Open the 2D experiment' });

describe('M03 station to Experiment hand-over (audit A-19)', () => {
  it('a plain visit opens on the 60 mm link', () => {
    openAt(EXPERIMENT);
    expect(fixedLink().value).toBe('2');
    expect(shownOption()).toBe(ON_60);
    expect(caseFor(null)).toEqual(startCase);
    expect(openingFor(null)).toEqual({ start: startCase, unknown: false });
    expect(note()).toBeNull();
  });

  it('the station case is the engine itself: same four lengths, same fixed link, same roles and the same kind of linkage', () => {
    const c = stationCase()!;
    expect(c).toEqual({ setId: 'grashof', ground: 4 });
    expect(caseFor(encodeCase(c))).toEqual(c);
    expect(openingFor(encodeCase(c))).toEqual({ start: c, unknown: false });
    const mm = lengthSets.find(s => s.id === c.setId)!.mm;
    expect([...mm]).toEqual([START_CRANK, ROD_MM, BEAM_MM, FRAME_MM]);
    expect(mm[c.ground - 1]).toBe(FRAME_MM);
    const experiment = inputOf(mm, c.ground), station = stationInput(START_CRANK);
    // Frame 80, crank 30, rod 60, beam 70 in both views; the station stands on the other assembly (branch -1), the Experiment keeps +1.
    expect(roles(experiment)).toEqual(roles(station));
    expect(roles(experiment)).toEqual({ g: FRAME_MM, a: START_CRANK, b: ROD_MM, c: BEAM_MM });
    expect(experiment.groundIndex).toBe(station.groundIndex);
    expect(experiment.inputIndex).toBe(station.inputIndex);
    expect(experiment.branch).toBe(1);
    expect(runOf(experiment).classification).toBe(runOf(station).classification);
  });

  it('the station page itself links to the Experiment with its frame in the address, and following the link shows the 80 mm frame, paused, on a real pose', () => {
    const { router } = openAt(STATION);
    expect(screen.getByTestId('plant-station')).toBeTruthy();
    expect(stationExperimentPath()).toBe(FROM_STATION);
    expect(screen.getByTestId('plant-status-list').textContent).toContain(`opens from here with the same link fixed, the ${FRAME_MM} mm frame, and the ${START_CRANK} mm crank`);
    // The address the link carries is the whole hand-over: nothing runs on the click, so a new tab opened from it gets the same case and this tab is untouched.
    expect(stationLink().getAttribute('href')).toBe(FROM_STATION);
    fireEvent.click(stationLink());
    expect(address(router)).toBe(FROM_STATION);
    expect(shownOption()).toBe(ON_FRAME);
    expect(fixedLink().value).toBe('4');
    expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy();
    expect(screen.getByTestId('observation').textContent).toBe('');
    expect(within(screen.getByTestId('try-fourbar')).getByRole('img').getAttribute('aria-label')).toContain(`fixed link ${FRAME_MM} mm, input ${START_CRANK} mm, coupler ${ROD_MM} mm, output ${BEAM_MM} mm`);
  });

  it('arrive from the station, then arrive directly: the direct arrival opens on the 60 mm link again', async () => {
    const { router } = openAt(STATION);
    fireEvent.click(stationLink());
    expect(shownOption()).toBe(ON_FRAME);
    // Another section and back by the section bar's plain address.
    await go(router, '/lab/M03/concepts');
    await go(router, EXPERIMENT);
    expect(shownOption()).toBe(ON_60);
    // The plain address while the Experiment is already on show (the section bar's own tab): the bench starts again on the plain case.
    await go(router, FROM_STATION);
    expect(shownOption()).toBe(ON_FRAME);
    await go(router, EXPERIMENT);
    expect(shownOption()).toBe(ON_60);
    // Back to the entry made by the station link: that address still names the frame.
    await go(router, -1);
    expect(address(router)).toBe(FROM_STATION);
    expect(shownOption()).toBe(ON_FRAME);
  });

  it('a reload, a bookmark or a new tab after the hand-over opens on the 80 mm frame again', () => {
    const first = openAt(STATION);
    fireEvent.click(stationLink());
    const kept = address(first.router);
    first.view.unmount(); // the page is gone: nothing in memory may carry the case
    openAt(kept);
    expect(shownOption()).toBe(ON_FRAME);
    cleanup();
    openAt(EXPERIMENT); // and a fresh page on the plain address is unaffected by either
    expect(shownOption()).toBe(ON_60);
  });

  it('the learner\'s own fixed link is the bench\'s state: it survives Reset, and is not kept when the Experiment is left', async () => {
    const { router } = openAt(FROM_STATION);
    fireEvent.change(fixedLink(), { target: { value: '3' } });
    expect(shownOption()).toBe('Fixed link: 70 mm');
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(shownOption()).toBe('Fixed link: 70 mm');
    expect(address(router)).toBe(FROM_STATION); // a choice does not rewrite the address
    await go(router, '/lab/M03/concepts');
    await go(router, -1);
    expect(shownOption()).toBe(ON_FRAME);
    await go(router, EXPERIMENT);
    fireEvent.change(fixedLink(), { target: { value: '1' } });
    await go(router, '/lab/M03/concepts');
    await go(router, EXPERIMENT);
    expect(shownOption()).toBe(ON_60);
  });

  const setChoice = () => Array.from(document.querySelectorAll('select')).find(el => lengthSets.some(x => x.id === el.value))!.value;
  const NOTE = 'This link asks for a case that this experiment does not have. The experiment has opened on its usual case instead: the 60 mm link is fixed.';
  const pack = (text: string) => Buffer.from(text, 'utf8').toString('base64url');
  const VALID = encodeCase({ setId: 'grashof', ground: 4 });

  it('the hand-over path is the Experiment route with the case envelope as its one parameter', () => {
    const [path, query] = FROM_STATION.split('?');
    expect(path).toBe(EXPERIMENT);
    expect(query).toMatch(/^case=[A-Za-z0-9_-]+$/); // needs no escaping in an address
    expect(query!.length - 'case='.length).toBeLessThanOrEqual(CASE_CAP);
    expect(JSON.parse(Buffer.from(query!.slice(5), 'base64url').toString('utf8'))).toMatchObject({ topicId: 'M03', schemaVersion: 1, parametersSI: { lengthsSI: [0.03, 0.06, 0.07, 0.08], groundIndex: 4 } });
    openAt(FROM_STATION);
    expect(shownOption()).toBe(ON_FRAME);
    expect(note()).toBeNull();
  });

  it('an envelope for any case of the Experiment opens that case, with no note', () => {
    for (const set of lengthSets) for (const ground of [1, 2, 3, 4]) {
      const { view } = openAt(experimentPathFor({ setId: set.id, ground }));
      expect(setChoice()).toBe(set.id);
      expect(fixedLink().value).toBe(String(ground));
      expect(shownOption()).toBe(`Fixed link: ${linkName(set.mm, ground - 1)}`);
      expect(note()).toBeNull();
      expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy(); // paused
      view.unmount();
    }
  });

  it('a payload that fails any check opens the plain case and says so; nothing from it is applied (master U1)', () => {
    const station = JSON.parse(Buffer.from(VALID, 'base64url').toString('utf8')) as { parametersSI: Record<string, unknown>; schemaVersion: number };
    const variant = (change: (o: typeof station) => void) => { const o = structuredClone(station); change(o); return pack(JSON.stringify(o)); }; // key order is kept, so still canonical
    const refused: Record<string, string> = {
      'empty': '',
      'the earlier plain id': 'beam-engine',
      'a word': 'frame',
      'a problem id': 'M03-P020',
      'not base64url': VALID + '=',
      'not UTF-8': Buffer.from([0xff, 0xfe]).toString('base64url'),
      'not JSON': pack('{"topicId":'),
      'another version': variant(o => { o.schemaVersion = 2; }),
      'an unknown field': variant(o => { o.parametersSI.cursor = 1; }),
      'a missing field': variant(o => { delete o.parametersSI.branch; }),
      'a value out of range': variant(o => { o.parametersSI.groundIndex = 5; }),
      'partly valid: the other length set, with a fixed link that does not exist': variant(o => { o.parametersSI.lengthsSI = [0.04, 0.05, 0.06, 0.08]; o.parametersSI.groundIndex = 5; }),
      'a valid input that is not a case of this Experiment': variant(o => { o.parametersSI.branch = -1; }),
      'over the size cap': VALID + 'A'.repeat(CASE_CAP),
    };
    expect(openingFor(variant(() => {})).unknown).toBe(false); // the helper itself makes an accepted payload when nothing is changed
    for (const [what, payload] of Object.entries(refused)) {
      expect([what, openingFor(payload).unknown]).toEqual([what, true]);
      const { view } = openAt(`${EXPERIMENT}?case=${encodeURIComponent(payload)}`);
      expect([what, setChoice(), shownOption()]).toEqual([what, 'grashof', ON_60]);
      expect(note()!.textContent).toBe(NOTE);
      expect(note()!.getAttribute('role')).toBe('status');
      view.unmount();
    }
    // The first value is the one read; a second, valid one does not rescue it.
    openAt(`${EXPERIMENT}?case=frame&case=${VALID}`);
    expect(shownOption()).toBe(ON_60);
    expect(note()).not.toBeNull();
  });

  it('the subsection parameter names no case: sub=beam-engine opens the plain case, and sub=plant is still the Plant visit', async () => {
    const { router } = openAt(`${EXPERIMENT}?sub=beam-engine`);
    expect(shownOption()).toBe(ON_60);
    expect(note()).toBeNull(); // not a case value at all, so nothing to report
    await go(router, `${EXPERIMENT}?sub=${VALID}`);
    expect(shownOption()).toBe(ON_60);
    expect(note()).toBeNull();
    // Both parameters together: each keeps its own meaning.
    await go(router, `${EXPERIMENT}?sub=beam-engine&case=${VALID}`);
    expect(shownOption()).toBe(ON_FRAME);
    await go(router, `${STATION}&case=${VALID}`);
    expect(screen.getByTestId('plant-station')).toBeTruthy();
    expect(screen.queryByTestId('try-fourbar')).toBeNull();
    await go(router, STATION);
    expect(screen.getByTestId('plant-station')).toBeTruthy();
  });
});
