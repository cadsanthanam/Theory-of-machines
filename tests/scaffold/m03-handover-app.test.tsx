// @vitest-environment jsdom
// Audit A-19 through the real application shell and its hash routes: the M03 station's hand-over address opens the Experiment on the
// station's fixed link, and every other way in opens the plain case. The topic's own journeys are in topics/M03-four-bar/tests/handover.test.tsx;
// these live here because a topic may not import the application shell (master A3).
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/app/App';
import { stationExperimentPath } from '../../topics/M03-four-bar/experimentCase';
import { FRAME_MM } from '../../topics/M03-four-bar/station';

const preview = process.env.TOMM_BUILD_MODE === 'preview';
const build = { commit: 'a'.repeat(40), buildId: 'b'.repeat(64), lockSha256: 'c'.repeat(64), catalogueSha256: 'd'.repeat(64), mode: 'preview' } as const;
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); window.location.hash = ''; });

// The hand-over address is whatever the station links to (master U1 case envelope); this test needs no knowledge of its format.
const EXPERIMENT = '/lab/M03/experiment', FROM_STATION = stationExperimentPath();
const ON_60 = 'Fixed link: 60 mm', ON_FRAME = `Fixed link: ${FRAME_MM} mm`;

// The lesson registry is empty in a production-mode run: there the same addresses must show the placeholder and no bench, and nothing is skipped
// (the report gate, scripts/verify-test-reports.mjs, allows no skipped unit test).
describe('M03 hand-over in the application', () => {
  const load = (hash: string) => { window.location.hash = hash; return render(<App build={build} />); };
  // The lesson is a lazily loaded part of the application: allow it time on a busy machine rather than the default second.
  const link = async () => (await screen.findByLabelText('Fixed link', {}, { timeout: 20000 })) as HTMLSelectElement;

  const noBench = async () => { expect(await screen.findByTestId('topic-placeholder')).toBeTruthy(); expect(screen.queryByLabelText('Fixed link')).toBeNull(); };

  it('the hand-over address opens on the 80 mm frame, again after a reload, and the plain address on the 60 mm link', async () => {
    const first = load(`#${FROM_STATION}`);
    if (!preview) { await noBench(); return; }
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
    if (!preview) { await noBench(); return; }
    expect((await link()).selectedOptions[0]!.textContent).toBe(ON_FRAME);
    const tab = within(screen.getByRole('navigation', { name: 'Learning sections' })).getByRole('link', { name: 'Experiment' });
    expect(tab.getAttribute('href')).toBe(`#${EXPERIMENT}`);
    fireEvent.click(tab);
    await waitFor(() => expect(window.location.hash).toBe(`#${EXPERIMENT}`));
    await waitFor(async () => expect((await link()).selectedOptions[0]!.textContent).toBe(ON_60), { timeout: 20000 });
  }, 60000);
});
