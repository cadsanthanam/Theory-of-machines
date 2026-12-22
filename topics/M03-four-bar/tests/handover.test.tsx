// @vitest-environment jsdom
// Audit A-19: the beam engine station's "Open the 2D experiment" link must land on the station's fixed link (the 80 mm frame),
// not on the Experiment's own opening case (the 60 mm link). The opening case is named by the address (`?case=beam-engine` on the
// Experiment route, master U1), not by memory: so it survives a reload and a new tab, and no other way into the Experiment inherits it.
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { RouterProvider, createMemoryRouter, useSearchParams } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Plant from '../Plant';
import { CASE_PARAM, STATION_CASE, caseFor, lengthSets, openingFor, startCase, stationCase, stationExperimentPath } from '../experimentCase';
import { practice, questions, worked } from '../content';
import { TryFourBar, inputOf } from '../TryFourBar';
import { roles, runOf } from '../model';
import { BEAM_MM, FRAME_MM, ROD_MM, START_CRANK, inputOf as stationInput } from '../station';

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); window.location.hash = ''; });

const EXPERIMENT = '/lab/M03/experiment', STATION = `${EXPERIMENT}?sub=plant`, FROM_STATION = `${EXPERIMENT}?case=beam-engine`;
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
    expect(caseFor(STATION_CASE)).toEqual(c);
    expect(openingFor(STATION_CASE)).toEqual({ start: c, unknown: false });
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

  it('the hand-over path is the Experiment route with the named case, written in one place', () => {
    expect(CASE_PARAM).toBe('case');
    expect(STATION_CASE).toBe('beam-engine');
    expect(stationExperimentPath()).toBe('/lab/M03/experiment?case=beam-engine');
    expect(FROM_STATION).toBe(stationExperimentPath());
    openAt(FROM_STATION);
    expect(shownOption()).toBe(ON_FRAME);
    expect(note()).toBeNull();
  });

  it('a case the Experiment does not have opens the plain case and says so; nothing from it is applied (master U1)', () => {
    for (const id of ['', 'frame', 'BEAM-ENGINE', 'beam-engine2', ' beam-engine', 'plant', 'grashof', '4', 'M03-P020', 'eyJ2IjoxfQ']) {
      expect(openingFor(id)).toEqual({ start: startCase, unknown: true });
      const { view } = openAt(`${EXPERIMENT}?case=${encodeURIComponent(id)}`);
      expect(shownOption()).toBe(ON_60);
      expect(note()!.textContent).toBe('This link asks for a case that this experiment does not have. The experiment has opened on its usual case instead: the 60 mm link is fixed.');
      expect(note()!.getAttribute('role')).toBe('status');
      view.unmount();
    }
    // The first value is the one read; a second one does not rescue or change it.
    openAt(`${EXPERIMENT}?case=frame&case=beam-engine`);
    expect(shownOption()).toBe(ON_60);
    expect(note()).not.toBeNull();
  });

  it('the subsection parameter no longer names a case: sub=beam-engine opens the plain case, and sub=plant is still the Plant visit', async () => {
    const { router } = openAt(`${EXPERIMENT}?sub=beam-engine`);
    expect(shownOption()).toBe(ON_60);
    expect(note()).toBeNull(); // not a case value at all, so nothing to report
    await go(router, `${EXPERIMENT}?sub=frame`);
    expect(shownOption()).toBe(ON_60);
    expect(note()).toBeNull();
    // Both parameters together: each keeps its own meaning.
    await go(router, `${EXPERIMENT}?sub=beam-engine&case=beam-engine`);
    expect(shownOption()).toBe(ON_FRAME);
    await go(router, `${STATION}&case=beam-engine`);
    expect(screen.getByTestId('plant-station')).toBeTruthy();
    expect(screen.queryByTestId('try-fourbar')).toBeNull();
    await go(router, STATION);
    expect(screen.getByTestId('plant-station')).toBeTruthy();
  });

  it('the named case shares no value with a problem id, which shared pages put in the same parameter', () => {
    // src/shared/learning/Board.tsx links a solved problem to "/lab/<topic>/experiment?case=<problem id>" and looks the id up among problems.
    // M03 does not use that board today. If it ever does, neither reader can take the other's value for its own.
    const problemIds = [...worked, ...practice, ...questions].map(p => p.id);
    expect(problemIds.length).toBeGreaterThan(0);
    for (const id of problemIds) {
      expect(id).toMatch(/^M03-P\d{3}$/);
      expect(id).not.toBe(STATION_CASE);
      expect(openingFor(id)).toEqual({ start: startCase, unknown: true });
    }
    expect(STATION_CASE).not.toMatch(/^[A-Z]\d{2}-/);
    expect(problemIds.find(id => id === STATION_CASE)).toBeUndefined(); // the board's own lookup: an exact match among problem ids
  });
});
