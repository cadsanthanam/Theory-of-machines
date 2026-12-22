import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { Reading } from '../Reading';
import { mistakes, think } from '../lesson';

// The Concepts page as it is rendered (static markup, no browser): the order of its parts and the labels of the turn-back figure.
const page = (section: 'intro' | 'concepts' | 'summary') => renderToStaticMarkup(<MemoryRouter><Reading section={section} /></MemoryRouter>);

it('the turn-back figure labels the crank pin B at both positions, as the text beside it says', () => {
  const html = page('concepts'), figure = html.slice(html.indexOf('data-testid="shaper-ends-figure"'));
  expect(figure.split('data-pin="B"')).toHaveLength(3);
  expect(figure).toMatch(/<text[^>]*data-pin="B"[^>]*>B<\/text>/);
  expect(figure).toContain('The crank pin B is shown at both positions.');
  expect(html).toContain('The figure shows the pin B at both of these positions. The triangle OCB then has a right angle at B.');
  for (const name of ['O', 'C', 'α', 'S']) expect(figure, name).toContain(`>${name}</text>`);
});
