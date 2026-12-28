// Hints one at a time, for a problem card of the shared Solved-problems and Assessment pages (the card shows this in its figure place).
// Practice problems and questions offer two hints on request (topic SSOT 3.4 and 3.5); `afterWrong` and `solution` are kept for topics that wait.
// The shared card does not tell its figure how a check went, so this reads the marks the card prints.
import { useEffect, useRef, useState } from 'react';
import { Button } from '../../src/shared/ui/Button';

export interface HintsProps {
  readonly lines: readonly string[];
  /** A question: offer the hints only after a check with a wrong answer. */
  readonly afterWrong?: boolean;
  readonly solution?: readonly string[];
}
export function Hints({ lines, afterWrong = false, solution }: HintsProps) {
  const box = useRef<HTMLDivElement>(null), [open, setOpen] = useState(!afterWrong), [count, setCount] = useState(0);
  useEffect(() => {
    const card = box.current?.closest('article');
    if (!card || open) return;
    const look = () => { if (card.querySelector('[data-mark="wrong"], [data-mark="not-a-number"]')) setOpen(true); };
    look();
    const seen = new MutationObserver(look);
    seen.observe(card, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-mark'] });
    return () => seen.disconnect();
  }, [open]);
  const done = count >= lines.length;
  return <div className="f04-hints" ref={box} data-testid="f04-hints">
    {open ? <>
      <ol aria-live="polite" hidden={count === 0}>{lines.slice(0, count).map((line) => <li key={line}>{line}</li>)}</ol>
      {done ? null : <Button onClick={() => setCount(count + 1)} data-testid="f04-hint">{count === 0 ? 'Show a hint' : 'Show the next hint'}</Button>}
      {done && solution ? <details data-testid="f04-full-solution"><summary>Full solution</summary><ol>{solution.map((s) => <li key={s}>{s}</li>)}</ol></details> : null}
    </> : null}
  </div>;
}
