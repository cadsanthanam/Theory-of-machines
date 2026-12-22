// @vitest-environment jsdom
// Audit A-19: the beam engine station's "Open the 2D experiment" link must land on the station's fixed link (the 80 mm frame),
// not on the Experiment's own opening case (the 60 mm link). The hand-over is one page session (experimentCase.ts).
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { experimentSession, lengthSets, openOnStationFrame, resetExperimentCase, startCase, stationCase } from '../experimentCase';
import { TryFourBar, inputOf } from '../TryFourBar';
import { roles, runOf } from '../model';
import { BEAM_MM, FRAME_MM, ROD_MM, START_CRANK, inputOf as stationInput } from '../station';

beforeEach(() => resetExperimentCase());
afterEach(() => cleanup());

const fixedLink = () => screen.getByLabelText('Fixed link') as HTMLSelectElement;
const shownOption = () => fixedLink().selectedOptions[0]!.textContent;

describe('M03 station to Experiment hand-over (audit A-19)', () => {
  it('a direct visit still opens on the 60 mm link', () => {
    expect(experimentSession.get()).toEqual(startCase);
    render(<MemoryRouter><TryFourBar /></MemoryRouter>);
    expect(fixedLink().value).toBe('2');
    expect(shownOption()).toBe('Fixed link: 60 mm');
  });

  it('the station case is the engine itself: same four lengths, same fixed link, same roles and the same kind of linkage', () => {
    const c = stationCase()!;
    expect(c).toEqual({ setId: 'grashof', ground: 4 });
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

  it('opening from the station lands the Experiment on the 80 mm frame, paused, on a real pose', () => {
    openOnStationFrame();
    render(<MemoryRouter><TryFourBar /></MemoryRouter>);
    expect(fixedLink().value).toBe('4');
    expect(shownOption()).toBe(`Fixed link: ${FRAME_MM} mm`);
    expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy();
    expect(screen.getByTestId('observation').textContent).toBe('');
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain(`fixed link ${FRAME_MM} mm, input ${START_CRANK} mm, coupler ${ROD_MM} mm, output ${BEAM_MM} mm`);
  });

  it('a link with the station\'s handler, followed by a route change, shows the Experiment on the station\'s frame', () => {
    render(<MemoryRouter initialEntries={['/station']}><Routes>
      <Route path="/station" element={<Link to="/lab/M03/experiment" onClick={openOnStationFrame}>Open the 2D experiment</Link>} />
      <Route path="/lab/M03/experiment" element={<TryFourBar />} />
    </Routes></MemoryRouter>);
    fireEvent.click(screen.getByRole('link', { name: 'Open the 2D experiment' }));
    expect(shownOption()).toBe(`Fixed link: ${FRAME_MM} mm`);
  });

  it('the station page wires its link to that handler and no longer says the case is not shared', () => {
    const src = readFileSync('topics/M03-four-bar/Plant.tsx', 'utf8');
    expect(src).toMatch(/<Link[^>]*to="\/lab\/M03\/experiment"[^>]*onClick=\{openOnStationFrame\}[^>]*>Open the 2D experiment<\/Link>/);
    expect(src).not.toContain('does not share');
  });

  it('the learner\'s own choice of fixed link is kept when the Experiment is left and opened again, and Reset keeps the case', () => {
    const first = render(<MemoryRouter><TryFourBar /></MemoryRouter>);
    fireEvent.change(fixedLink(), { target: { value: '3' } });
    expect(experimentSession.get()).toEqual({ setId: 'grashof', ground: 3 });
    first.unmount();
    render(<MemoryRouter><TryFourBar /></MemoryRouter>);
    expect(shownOption()).toBe('Fixed link: 70 mm');
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(shownOption()).toBe('Fixed link: 70 mm');
  });
});
