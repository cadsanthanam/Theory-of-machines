// @vitest-environment jsdom
// OW-23: the shell starts the page again when the visible tab changes, and leaves it alone when only the case in the address changes.
// The Plant visit shares the Experiment's path (master U1), so the path alone cannot tell the two apart.
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { ScaffoldShell } from '../../src/app/ScaffoldShell';

const build = { commit: 'a'.repeat(40), buildId: 'b'.repeat(64), lockSha256: 'c'.repeat(64), catalogueSha256: 'd'.repeat(64), mode: 'production' } as const;
const EXPERIMENT = '/lab/K01/experiment', PLANT = EXPERIMENT + '?sub=plant';
let scrollTo: ReturnType<typeof vi.fn>;
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
  scrollTo = vi.fn();
  vi.stubGlobal('scrollTo', scrollTo);
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

/** Opens the shell at one address, puts focus on a control inside the page, then goes to another address. */
async function go(from: string, to: string) {
  const router = createMemoryRouter([{ path: '*', element: <ScaffoldShell build={build}><button>inside</button></ScaffoldShell> }], { initialEntries: [from] });
  render(<RouterProvider router={router} />);
  const inside = screen.getByRole('button', { name: 'inside' });
  inside.focus();
  expect(document.activeElement).toBe(inside);
  scrollTo.mockClear();
  await act(async () => { await router.navigate(to); });
  expect(router.state.location.pathname + router.state.location.search).toBe(to);
  return { main: screen.getByRole('main'), inside };
}

describe('the page starts again when the visible tab changes', () => {
  it.each([
    ['the Experiment to the Plant visit', EXPERIMENT, PLANT],
    ['a given problem to the Plant visit', EXPERIMENT + '?problem=K01-W1', PLANT],
    ['the Plant visit back to the Experiment', PLANT, EXPERIMENT],
    ['the Plant visit to a given case', PLANT, EXPERIMENT + '?case=eyJ9'],
    ['one section to another', EXPERIMENT, '/lab/K01/solve'],
  ])('from %s', async (_name, from, to) => {
    const { main } = await go(from, to);
    expect(document.activeElement).toBe(main);
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith(0, 0);
  });
});

describe('the page stays where it is when the tab is the same', () => {
  it.each([
    ['another problem opens', EXPERIMENT + '?problem=K01-W1', EXPERIMENT + '?problem=K01-W2'],
    ['a case opens on the plain Experiment', EXPERIMENT, EXPERIMENT + '?case=eyJ9'],
    ['the walk-round view of the Plant visit closes', PLANT + '&view=360', PLANT],
  ])('when %s', async (_name, from, to) => {
    const { inside } = await go(from, to);
    expect(document.activeElement).toBe(inside);
    expect(scrollTo).not.toHaveBeenCalled();
  });
});
