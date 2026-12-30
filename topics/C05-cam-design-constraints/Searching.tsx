// The written pages draw first and work their least-size searches out afterwards, one at a time. What a card or a concept prints from a
// search says "Working this out…" until that search is in, and nothing is marked or shown as an answer before then: a press of Check or of
// a button that shows answers on such a card is kept, and carried out when the card is complete.
import { useEffect, useState } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import { SEARCHES } from './content';
import type { Drawn, SearchKey } from './content';
import { WORKING } from './lesson';

/** Run every search now (tests of the finished pages). */
export function finishSearches(): void { for (const s of Object.values(SEARCHES)) s.run(); }

/**
 * Runs the searches still to do, one for each turn of the browser after it has drawn the page, those in `first` ahead of the rest.
 * Returns the one now waiting, or undefined when all are in; the page redraws after each.
 */
export function useSearches(keys: readonly SearchKey[], first: readonly SearchKey[] = []): SearchKey | undefined {
  const [, again] = useState(0);
  const next = [...first, ...keys].find((k) => !SEARCHES[k].done());
  useEffect(() => {
    if (next === undefined) return;
    let timer = 0;
    // A frame and then a timer, so that what is on the page has been painted before the search holds the browser.
    const frame = requestAnimationFrame(() => { timer = window.setTimeout(() => { SEARCHES[next].run(); again((n) => n + 1); }, 0); });
    return () => { cancelAnimationFrame(frame); window.clearTimeout(timer); };
  }, [next]);
  return next;
}

/** The page's one polite announcement: that values are on the way, and then that they are all there. */
export function Progress({ waiting, asked }: { waiting: boolean; asked?: boolean }) {
  const [text, setText] = useState(''), [waited, setWaited] = useState(false);
  // Written after the line is on the page, so that a screen reader hears it.
  useEffect(() => {
    if (waiting) { setWaited(true); setText(asked ? `${WORKING} It will show when ready.` : WORKING); }
    else if (waited) setText('Every value on this page is in.');
  }, [waiting, asked, waited]);
  return <p className="c05-progress" role="status" data-testid="c05-progress">{text}</p>;
}

export const Pending = ({ children }: { children?: ReactNode }) => <p className="c05-working" data-testid="c05-working">{children ?? WORKING}</p>;

/** The buttons of a shared card that mark an answer or show one. */
const GIVES = '[data-testid=gear-check], [data-testid=gear-step], [data-testid=gear-answers]';

/**
 * A page of cards, drawn by `page` from `draw` again after each search. A press of one of those buttons on a card that is still waiting is
 * held back from the card and carried out once the card is complete; its searches are run next.
 */
export function HeldCards({ draw, page }: { draw: () => readonly Drawn[]; page: (cards: readonly Drawn[]) => ReactNode }) {
  const [asked, setAsked] = useState<{ readonly id: string; readonly button: HTMLElement } | null>(null);
  const cards = draw(), searchingOf = (id: string): readonly SearchKey[] => cards.find((c) => c.problem.id === id)?.searching ?? [];
  const next = useSearches(cards.flatMap((c) => c.searching), asked ? searchingOf(asked.id) : []);
  useEffect(() => {
    if (!asked || searchingOf(asked.id).length) return;
    setAsked(null);
    asked.button.click();
  });
  const hold = (e: MouseEvent) => {
    const button = (e.target as Element).closest<HTMLElement>(GIVES), id = button?.closest('article')?.getAttribute('data-testid')?.replace('gear-', '');
    if (!button || !id || !searchingOf(id).length) return;
    e.preventDefault(); e.stopPropagation();
    setAsked({ id, button });
  };
  return <div onClickCapture={hold} data-searching={next} data-testid="c05-cards">
    <Progress waiting={next !== undefined} asked={asked !== null} />
    {page(cards)}
  </div>;
}
