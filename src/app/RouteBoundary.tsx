import { Component, createElement, lazy, Suspense, useEffect, useId, useRef, useState } from 'react';
import type { ComponentType, LazyExoticComponent, ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

// A lazily loaded route (a lesson, a plant visit, a chapter map) that fails must not take the shell down with it: the header,
// course list and footer stay usable and the learner gets a plain explanation and a way out (master U5, U6).
export type RouteLoader<P> = () => Promise<{ default: ComponentType<P> }>;

// Marks a failure to fetch the route's code, as distinct from an error while the loaded route renders.
class RouteLoadError extends Error {
  constructor(cause: unknown) { super('The route could not be loaded.', { cause }); }
}
// One lazy component per loader, so moving between sections of a topic does not reload it. React caches a rejected import,
// so a failed load evicts the entry and the next visit creates a fresh lazy component that fetches again.
const loaded = new WeakMap<object, unknown>();
function lazyFor<P>(load: RouteLoader<P>): LazyExoticComponent<ComponentType<P>> {
  let found = loaded.get(load) as LazyExoticComponent<ComponentType<P>> | undefined;
  if (!found) {
    found = lazy(() => load().catch((error: unknown) => { throw new RouteLoadError(error); }));
    loaded.set(load, found);
  }
  return found;
}
// A caught render error still reaches window error listeners (and browser test collectors), as an uncaught one would.
function report(error: unknown) {
  if (typeof reportError === 'function') reportError(error);
  else window.dispatchEvent(new ErrorEvent('error', { error, message: error instanceof Error ? error.message : String(error) }));
}

class Catch extends Component<{ onError: (error: unknown) => void; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override componentDidCatch(error: unknown) { this.props.onError(error); }
  override render() { return this.state.failed ? null : this.props.children; }
}
// Rendered beside the route inside the same Suspense boundary, so its effect runs once the route's content is on screen.
function Shown({ onShown }: { onShown: () => void }) {
  useEffect(onShown, [onShown]);
  return null;
}

type Failure = 'load' | 'render';
function Failed({ what, failure, onRetry }: { what: string; failure: Failure; onRetry: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null), id = useId();
  // Move focus to the message so keyboard and screen-reader users learn what happened and where the way out is.
  useEffect(() => { heading.current?.focus(); }, []);
  const reload = <button type="button" onClick={() => window.location.reload()}>Reload the page</button>;
  return <section className="panel" role="alert" aria-labelledby={id} data-testid="route-error" data-failure={failure}>
    {failure === 'load' ? <>
      <h2 id={id} ref={heading} tabIndex={-1}>This {what} could not be opened</h2>
      <p>The connection may have dropped, or the site may have been updated while this page was open. Check your connection, then reload the page. You will come back to this place.</p>
    </> : <>
      <h2 id={id} ref={heading} tabIndex={-1}>Something went wrong while showing this {what}</h2>
      <p>Try again. If the same thing happens, reload the page.</p>
    </>}
    <p>The rest of the site still works: you can choose another topic from the course list.</p>
    {/* After a failed load only a reload is offered: a stylesheet that failed to load is not requested again in this page. */}
    <div className="actions">{failure === 'render' ? <><button type="button" onClick={onRetry}>Try again</button>{reload}</> : reload}</div>
  </section>;
}

export function RouteBoundary<P extends object>({ load, props, loading, what }: {
  load: RouteLoader<P>;
  props: P;
  /** Plain text shown while the route loads, such as "Loading lesson…". */
  loading: string;
  /** What failed, in the learner's words, such as "lesson" or "plant visit". */
  what: string;
}) {
  const location = useLocation(), route = location.pathname + location.search;
  const [failure, setFailure] = useState<Failure | null>(null), [generation, setGeneration] = useState(0),
    [seen, setSeen] = useState(route), [refocus, setRefocus] = useState(false);
  // Any route change clears a failure and mounts the route afresh; without a failure the route keeps its state.
  if (seen !== route) {
    setSeen(route);
    if (failure) { setFailure(null); setGeneration(n => n + 1); }
  }
  const shown = useRef(() => {});
  shown.current = () => {
    if (!refocus) return;
    setRefocus(false);
    // After a successful retry the button that had focus is gone: move focus to the shell's main region, which holds the content.
    document.getElementById('main')?.focus({ preventScroll: true });
  };
  const [onShown] = useState(() => () => shown.current());
  if (failure) return <Failed what={what} failure={failure} onRetry={() => { setFailure(null); setGeneration(n => n + 1); setRefocus(true); }} />;
  const Route = lazyFor(load);
  return <Catch key={generation} onError={error => {
      if (error instanceof RouteLoadError) { loaded.delete(load); setFailure('load'); }
      else { report(error); setFailure('render'); }
    }}>
      <Suspense fallback={<p role="status">{loading}</p>}>{createElement(Route as ComponentType<P>, props)}<Shown onShown={onShown} /></Suspense>
    </Catch>;
}
