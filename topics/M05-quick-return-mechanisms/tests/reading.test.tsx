import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { Reading } from '../Reading';
import { mistakes, think } from '../lesson';

// The Concepts page as it is rendered (static markup, no browser): the order of its parts and the labels of the turn-back figure.
const page = (section: 'intro' | 'concepts' | 'summary') => renderToStaticMarkup(<MemoryRouter><Reading section={section} /></MemoryRouter>);

it('"Think first" comes before the ideas and the common mistakes that answer it, with its answer closed', () => {
  const html = page('concepts');
  const at = (part: string) => { const i = html.indexOf(part); expect(i, part).toBeGreaterThanOrEqual(0); return i; };
  expect(at('data-testid="shaper-think"')).toBeLessThan(at('data-concept="1"'));
  expect(at('data-concept="6"')).toBeLessThan(at('Common mistakes'));
  expect(html.split('data-testid="shaper-think"')).toHaveLength(2);
  // The sentence that settles the question (a faster motor shortens both times alike) is read after the question, not before it.
  expect(mistakes.flat().some((x) => x.includes('A faster motor shortens both times by the same factor.'))).toBe(true);
  expect(at(think.prompt.slice(0, 40))).toBeLessThan(at('A faster motor shortens both times by the same factor.'));
  const answer = html.slice(at('data-testid="shaper-think"'), at('data-concept="1"'));
  expect(answer).toContain('<details><summary>Show the answer</summary>'); expect(answer).not.toContain('<details open');
});

it('the drawn radio button falls back to the system control in high-contrast mode', () => {
  const css = readFileSync(fileURLToPath(new URL('../lesson.css', import.meta.url)), 'utf8');
  // The ring is a background image, which forced colours remove; without this rule the radio and its checked state could not be seen.
  expect(css).toMatch(/\.shaper-lesson \.lrn-option input\[type=radio\]\{appearance:none;[^}]*background:radial-gradient/);
  expect(css).toMatch(/@media\(forced-colors:active\)\{\.shaper-lesson \.lrn-option input\[type=radio\]\{appearance:auto;background:none\}\}/);
});

it('the page says once where the pin P stands, so the block can pass it', () => {
  expect(page('concepts').split('It stands beside the slot, so the block can slide past it.')).toHaveLength(2);
});

it('the station panel and its reopen group use the theme variables that exist at run time', () => {
  const css = readFileSync(fileURLToPath(new URL('../lesson.css', import.meta.url)), 'utf8');
  expect(css).not.toContain('var(--color-'); // the Tailwind names are not emitted in the built page
  expect(css.split('background:color-mix(in srgb,var(--surface) 97%,transparent);color:var(--text)')).toHaveLength(3);
});

it('the turn-back figure labels the crank pin B at both positions, as the text beside it says', () => {
  const html = page('concepts'), figure = html.slice(html.indexOf('data-testid="shaper-ends-figure"'));
  expect(figure.split('data-pin="B"')).toHaveLength(3);
  expect(figure).toMatch(/<text[^>]*data-pin="B"[^>]*>B<\/text>/);
  expect(figure).toContain('The crank pin B is shown at both positions.');
  expect(html).toContain('The figure shows the pin B at both of these positions. The triangle OCB then has a right angle at B.');
  for (const name of ['O', 'C', 'α', 'S']) expect(figure, name).toContain(`>${name}</text>`);
});
