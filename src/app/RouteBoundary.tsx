import { Component, createElement, lazy, Suspense, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { ComponentType, LazyExoticComponent, ReactNode } from 'react';

// A lazily loaded route (a lesson, a plant visit, a chapter map) that fails must not take the shell down with it: the header,
// course list and footer stay usable and the learner gets a plain explanation and a way to try again (master U5, U6).
export type RouteLoader<P> = () => Promise<{ default: ComponentType<P> }>;

// One lazy component per loader, so moving between sections of a topic does not reload it. React caches a rejected import,
// so a failure evicts the entry and the next attempt creates a fresh lazy component that fetches again (as PlantVisit does).
const loaded = new WeakMap<object, unknown>();
function lazyFor<P>(load: RouteLoader<P>): LazyExoticComponent<ComponentType<P>> {
  let found = loaded.get(load) as LazyExoticComponent<ComponentType<P>> | undefined;
  if (!found) { found = lazy(load); loaded.set(load, found); }
  return found;
}

class Catch extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override componentDidCatch() { this.props.onError(); }
  override render() { return this.state.failed ? null : this.props.children; }
}

function Failed({ what, onRetry }: { what: string; onRetry: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null), id = useId();
  // Move focus to the message so keyboard and screen-reader users learn what happened and where the way out is.
  useEffect(() => { heading.current?.focus(); }, []);
  return <section className="panel" role="alert" aria-labelledby={id} data-testid="route-error">
    <h2 id={id} ref={heading} tabIndex={-1}>This {what} could not be opened</h2>
    <p>The connection may have dropped, or the site may have been updated while this page was open. Check your connection and try again. If that does not work, reload the page.</p>
    <p>The rest of the site still works: you can choose another topic from the course list.</p>
    <div className="actions">
      <button type="button" onClick={onRetry}>Try again</button>
      <button type="button" onClick={() => window.location.reload()}>Reload the page</button>
    </div>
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
  const [attempt, setAttempt] = useState(0), [failed, setFailed] = useState(false);
  // attempt is listed on purpose: after a failure it is the reason to look the component up again.
  const Route = useMemo(() => lazyFor(load), [load, attempt]);
  if (failed) return <Failed what={what} onRetry={() => { setFailed(false); setAttempt(n => n + 1); }} />;
  return <Catch key={attempt} onError={() => { loaded.delete(load); setFailed(true); }}>
    <Suspense fallback={<p role="status">{loading}</p>}>{createElement(Route as ComponentType<P>, props)}</Suspense>
  </Catch>;
}
