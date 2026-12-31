// @vitest-environment jsdom
// The written problems hold several least-size searches. None of them may run before the page that shows it.
import { cleanup, render } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SectionId } from '../../../src/shared/catalogue';

const calls = vi.hoisted(() => ({ solve: 0, search: 0 }));
vi.mock('../model', async (original) => {
  const real = await original<typeof import('../model')>();
  return { ...real, solve: (...a: Parameters<typeof real.solve>) => { calls.solve++; return real.solve(...a); }, judge: (...a: Parameters<typeof real.judge>) => { calls.solve++; return real.judge(...a); } };
});
// `findLeast` as the written problems and the lesson text import it.
vi.mock('../view', async (original) => {
  const real = await original<typeof import('../view')>();
  return { ...real, findLeast: (...a: Parameters<typeof real.findLeast>) => { calls.search++; return real.findLeast(...a); } };
});

afterEach(cleanup);

describe('nothing is worked out before it is shown', () => {
  it('loads the lesson without solving a cam, and keeps the searches for the pages that print them', async () => {
    const { default: Lab } = await import('../Lab');
    expect(calls).toEqual({ solve: 0, search: 0 });
    const show = (section: SectionId) => { render(createElement(MemoryRouter, null, createElement(Lab, { section }))); cleanup(); };
    show('intro');
    show('experiment');
    show('summary');
    expect(calls.search).toBe(0);
    // The pages that print searches are drawn before them: nothing has run when the page first appears.
    show('solve');
    show('assessment');
    show('concepts');
    expect(calls.search).toBe(0);
    const { finishSearches } = await import('../Searching');
    finishSearches();
    show('solve');
    const atSolved = calls.search;
    expect(atSolved).toBeGreaterThan(0);
    show('solve');
    show('assessment');
    expect(calls.search).toBeGreaterThanOrEqual(atSolved);
  }, 60_000);
});
