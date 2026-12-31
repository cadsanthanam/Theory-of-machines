// @vitest-environment jsdom
// The written problems ask the model about dozens of cams. None of them may be worked out before the page that shows it.
import { cleanup, render } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SectionId } from '../../../src/shared/catalogue';

const calls = vi.hoisted(() => ({ solve: 0 }));
vi.mock('../model', async (original) => {
  const real = await original<typeof import('../model')>();
  return { ...real, solve: (...a: Parameters<typeof real.solve>) => { calls.solve++; return real.solve(...a); } };
});

afterEach(cleanup);

describe('nothing is worked out before it is shown', () => {
  it('asks the model about no more than the preset cam until a page of problems or concepts is opened', async () => {
    const { default: Lab } = await import('../Lab');
    expect(calls.solve).toBeLessThanOrEqual(1);
    const show = (section: SectionId) => { render(createElement(MemoryRouter, null, createElement(Lab, { section }))); cleanup(); };
    show('intro');
    show('experiment');
    expect(calls.solve).toBeLessThanOrEqual(1);
    show('solve');
    const atSolved = calls.solve;
    expect(atSolved).toBeGreaterThan(1);
    show('solve');
    expect(calls.solve).toBe(atSolved);
    show('assessment');
    expect(calls.solve).toBeGreaterThan(atSolved);
  }, 60_000);
});
