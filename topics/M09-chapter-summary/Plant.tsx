// M09 Plant visit: the whole plant in one walk (chapter SSOT CS2, CS3). It plays the eight existing stations and owns none of them:
// no machine, asset, model, what-if or camera path of its own. Each station is the same component its topic opens, reading the same
// session, so it behaves identically from here. Only one station is mounted, and nothing is fetched until it is opened (PV10), so the
// cost of a station stays what verify-dist measures for that station. DRAFT, faculty review pending.
import { lazy, Suspense, useEffect, useRef, useSyncExternalStore } from 'react';
import type { ComponentType } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import type { PlantVisitComponent } from '../../src/shared/plant/contract';
import { rows, stationHref } from './summary';
import type { TopicKey } from './summary';
import { doneKey, getPlace, nextStation, previousStation, setPlace, stationInRange, subscribeAll } from './progress';
import './lesson.css';

type Loader = () => Promise<{ default: ComponentType<{ topicId: string }> }>;
const loaders: Readonly<Record<TopicKey, Loader>> = {
  M01: () => import('../M01-links-joints/Plant'), M02: () => import('../M02-mobility-mechanisms/Plant'),
  M03: () => import('../M03-four-bar/Plant'), M04: () => import('../M04-single-slider-crank-inversions/Plant'),
  M05: () => import('../M05-quick-return-mechanisms/Plant'), M06: () => import('../M06-double-slider-inversions/Plant'),
  M07: () => import('../M07-special-linkages/Plant'), M08: () => import('../M08-mechanism-synthesis/Plant'),
};
const stations = new Map<TopicKey, ComponentType<{ topicId: string }>>(rows.map(r => [r.id, lazy(loaders[r.id])]));
const walkHref = (n: number) => '/lab/M09/experiment?sub=plant&station=' + n;

const Walk: PlantVisitComponent = () => {
  const [params] = useSearchParams();
  // The address wins (a shared link or Back); without one the walk resumes where the learner left it.
  const n = params.has('station') ? stationInRange(Number(params.get('station'))) : getPlace();
  useEffect(() => { setPlace(n); }, [n]);
  const flags = useSyncExternalStore(subscribeAll, doneKey, doneKey);
  const row = rows[n - 1]!, Station = stations.get(row.id)!, next = nextStation(n), prev = previousStation(n);
  const doneCount = [...flags].filter(c => c === '1').length;
  // Move focus to the station heading after a change of station, not on first arrival.
  const heading = useRef<HTMLHeadingElement>(null), first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } heading.current?.focus(); }, [n]);
  return <section className="walk" aria-label="Full plant walk" data-testid="plant-walk" data-station={n}>
    <p className="eyebrow">The whole plant in one visit</p>
    <nav aria-label="Plant floor map"><ol className="walk-map" data-testid="walk-map">{rows.map((r, i) => {
      const done = flags[i] === '1', here = r.station === n, tried = done && r.id === 'M05';
      return <li key={r.id} className={(here ? 'walk-here ' : '') + (done ? 'walk-done' : '')}>
        <Link to={walkHref(r.station)} aria-current={here ? 'step' : undefined} data-testid={'walk-stop-' + r.station}>
          <span className="walk-number" aria-hidden="true">{done ? <Check size={16} strokeWidth={3} /> : r.station}</span>
          <span className="walk-name">Station {r.station}: {r.stationName}</span>
          <span className="walk-status" data-testid={'walk-status-' + r.station}>{done ? (tried ? 'Tried' : 'Done') : 'Not yet'}</span>
        </Link>
      </li>;
    })}</ol></nav>
    <p className="walk-progress" role="status" data-testid="walk-progress">{doneCount} of {rows.length} stations done. You can open any station; Next station follows the order 1 to 8.</p>
    {/* The station says what to look for as its own first line (its "arrive" sentence), so it is not repeated here. */}
    <header className="walk-head"><h2 ref={heading} tabIndex={-1} data-testid="walk-title">Station {row.station}: {row.stationName}</h2></header>
    <Suspense fallback={<p role="status">Loading station {row.station}…</p>}><Station key={row.id} topicId={row.id} /></Suspense>
    <div className="walk-nav actions">
      {prev && <Link className="touch-link" to={walkHref(prev)} data-testid="walk-prev">Previous station: {rows[prev - 1]!.stationName}</Link>}
      {next ? <Link className="primary-link" to={walkHref(next)} data-testid="walk-next">Next station: {rows[next - 1]!.stationName}<ArrowRight size={16} aria-hidden="true" /></Link>
        : <Link className="primary-link" to="/lab/M09/summary" data-testid="walk-finish">Finish: read the recap<ArrowRight size={16} aria-hidden="true" /></Link>}
      <Link className="touch-link" to={stationHref(row.id)}>Open this station on its own</Link>
    </div>
    <p className="muted summary-draft">Draft wording, faculty review pending. Each station is the one from its own topic; nothing here is new content.</p>
  </section>;
};
export default Walk;
