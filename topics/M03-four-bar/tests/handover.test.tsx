// @vitest-environment jsdom
// Audit A-19: the beam engine station's "Open the 2D experiment" link must land on the station's fixed link (the 80 mm frame),
// not on the Experiment's own opening case (the 60 mm link). The opening case is named by the address (`?sub=beam-engine` on the
// Experiment route, master U1), not by memory: so it survives a reload and a new tab, and no other way into the Experiment inherits it.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { RouterProvider, createMemoryRouter, useSearchParams } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../../src/app/App';
import Plant from '../Plant';
import { STATION_SUB, caseFor, lengthSets, startCase, stationCase, stationExperimentPath } from '../experimentCase';
import { TryFourBar, inputOf } from '../TryFourBar';
import { roles, runOf } from '../model';
import { BEAM_MM, FRAME_MM, ROD_MM, START_CRANK, inputOf as stationInput } from '../station';

const preview = process.env.TOMM_BUILD_MODE === 'preview';
const build = { commit: 'a'.repeat(40), buildId: 'b'.repeat(64), lockSha256: 'c'.repeat(64), catalogueSha256: 'd'.repeat(64), mode: 'preview' } as const;
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); window.location.hash = ''; });

const EXPERIMENT = '/lab/M03/experiment', STATION = `${EXPERIMENT}?sub=plant`, FROM_STATION = `${EXPERIMENT}?sub=${STATION_SUB}`;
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
  });

  it('the station case is the engine itself: same four lengths, same fixed link, same roles and the same kind of linkage', () => {
    const c = stationCase()!;
    expect(c).toEqual({ setId: 'grashof', ground: 4 });
    expect(caseFor(STATION_SUB)).toEqual(c);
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

  it('only the one known subsection id changes the opening case', () => {
    for (const sub of ['', 'frame', 'BEAM-ENGINE', 'plant', 'beam-engine2']) expect(caseFor(sub)).toEqual(startCase);
    openAt(`${EXPERIMENT}?sub=frame`);
    expect(shownOption()).toBe(ON_60);
  });
});

// The same journeys through the real application shell and its hash routes. The lesson registry is empty in a production-mode run.
describe.runIf(preview)('M03 hand-over in the application (preview registry)', () => {
  const load = (hash: string) => { window.location.hash = hash; return render(<App build={build} />); };
  // The lesson is a lazily loaded part of the application: allow it time on a busy machine rather than the default second.
  const link = async () => (await screen.findByLabelText('Fixed link', {}, { timeout: 20000 })) as HTMLSelectElement;

  it('the hand-over address opens on the 80 mm frame, again after a reload, and the plain address on the 60 mm link', async () => {
    const first = load(`#${FROM_STATION}`);
    expect((await link()).selectedOptions[0]!.textContent).toBe(ON_FRAME);
    expect(screen.getByTestId('current-section').textContent).toBe('Experiment');
    first.unmount();
    const again = load(`#${FROM_STATION}`);
    expect((await link()).selectedOptions[0]!.textContent).toBe(ON_FRAME);
    again.unmount();
    load(`#${EXPERIMENT}`);
    expect((await link()).selectedOptions[0]!.textContent).toBe(ON_60);
  }, 60000);

  it('after the hand-over, the section bar\'s Experiment link opens the plain case', async () => {
    load(`#${FROM_STATION}`);
    expect((await link()).selectedOptions[0]!.textContent).toBe(ON_FRAME);
    const tab = within(screen.getByRole('navigation', { name: 'Learning sections' })).getByRole('link', { name: 'Experiment' });
    expect(tab.getAttribute('href')).toBe(`#${EXPERIMENT}`);
    fireEvent.click(tab);
    await waitFor(() => expect(window.location.hash).toBe(`#${EXPERIMENT}`));
    await waitFor(async () => expect((await link()).selectedOptions[0]!.textContent).toBe(ON_60), { timeout: 20000 });
  }, 60000);
});
