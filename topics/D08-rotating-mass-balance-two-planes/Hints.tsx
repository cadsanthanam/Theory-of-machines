// Hints one at a time, for a practice problem or a question (topic SSOT 3.4 and 3.5), shown on request. The shared card offers one hint
// button for practice only, so this control stands in the card's figure place and the card is given no hint of its own.
import { useState } from 'react';
import { Button } from '../../src/shared/ui/Button';

export function Hints({ lines }: { lines: readonly string[] }) {
  const [count, setCount] = useState(0);
  return <div className="d08-hints" data-testid="d08-hints">
    <ol aria-live="polite" hidden={count === 0}>{lines.slice(0, count).map((line) => <li key={line}>{line}</li>)}</ol>
    {count < lines.length ? <Button onClick={() => setCount(count + 1)} data-testid="d08-hint">{count === 0 ? 'Show a hint' : 'Show the next hint'}</Button> : null}
  </div>;
}
