// M09 lab (preview, DRAFT): the Chapter 1 summary. Six tabs, each a summary of the matching tabs of M01 to M08, read from summary.ts.
// It owns no model, no figure and no scientific claim (chapter SSOT CS3, CS4). A tab a topic has not written is said so, never filled in.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Printer, RotateCcw } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import type { SectionId } from '../../src/shared/catalogue';
import { gists, practice, questions, worked } from '../M01-links-joints/lesson';
import { metadata } from './topic';
import { checkOrder, checkPrompt, checkRight, checkWrong, has, rowById, rows, stationHref, topicHref, writtenText } from './summary';
import type { SummaryRow, TopicKey, WrittenTab } from './summary';
import './lesson.css';

const walkHref = '/lab/M09/experiment?sub=plant';
const draftNote = <p className="muted summary-draft">Draft wording, faculty review pending. This summary adds no content of its own.</p>;

/** The one line a tab shows for a topic that has not written that tab. */
function NotWritten({ row, tab, label }: { row: SummaryRow; tab: WrittenTab; label: string }) {
  return has(row, tab)
    ? <Link className="touch-link" to={topicHref(row.id, tab)}>{label}</Link>
    : <p className="muted summary-missing" data-testid="not-written">{writtenText}</p>;
}

function Overview() {
  return <div className="summary-overview">
    <section className="intro-reading">
      <h2>Chapter 1 at a glance</h2>
      <p>Eight topics, eight machines. Each topic ends in a station on the plant floor where one machine shows its idea at work. This topic adds nothing new to learn: it puts the eight ideas side by side and lets you walk the whole plant in one visit.</p>
      <div className="actions"><Link className="primary-link" to={walkHref}>Walk the whole plant<ArrowRight size={16} aria-hidden="true" /></Link><Link to="/lab/M09/summary">Read the recap</Link></div>
    </section>
    <section aria-labelledby="map-h">
      <h2 id="map-h">The chapter map</h2>
      <ol className="chapter-map" data-testid="chapter-map">{rows.map(r => <li key={r.id} className="panel">
        <span className="map-number" aria-hidden="true">{r.station}</span>
        <div className="map-body"><h3><Link to={topicHref(r.id)}>{r.id} {r.title}</Link></h3><p className="map-takeaway">{r.takeAway}</p><p className="muted"><Link to={stationHref(r.id)}>Station {r.station}: {r.stationName}</Link></p></div>
      </li>)}</ol>
    </section>
    <section className="intro-objectives"><h2>What you will do</h2><ul>{metadata.objectives.map(o => <li key={o.id}>{o.title}</li>)}</ul><p className="muted">About {metadata.estimatedMinutes} minutes for the topic.</p></section>
    {draftNote}
  </div>;
}

function Concepts() {
  return <div className="summary-concepts"><h2>What each topic explains</h2><p>One card per topic: what it sets out to explain, and the rule its station shows. Open a topic's own Concepts for the full explanation.</p>
    <div className="summary-grid">{rows.map(r => <section key={r.id} className="panel" data-testid={'concept-' + r.id}>
      <h3>{r.id} {r.title}</h3>
      <p><strong>Explains:</strong> {r.objective}</p>
      <p><strong>The rule:</strong> {r.rule}</p>
      {r.id === 'M01' && has(r, 'concepts') && <details><summary>The eight concepts of M01, one line each</summary><ul>{Object.entries(gists).map(([t, g]) => <li key={t}><strong>{t}.</strong> {g}</li>)}</ul></details>}
      <NotWritten row={r} tab="concepts" label={`Read the Concepts of ${r.id}`} />
    </section>)}</div>{draftNote}</div>;
}

function Experiments() {
  return <div className="summary-experiments"><h2>Eight experiments, one idea each</h2><p>Each experiment is the same screen you used in its own topic. For M02, M04, M05, M07 and M08 the matching station in the plant shares its case, so what you set in one is what you find in the other. M01, M03 and M06 keep the experiment and the station apart: the station has its own cases.</p>
    <ul className="summary-list" data-testid="experiment-list">{rows.map(r => <li key={r.id} className="panel">
      <div><h3>{r.id}: {r.experiment}</h3><p>{r.takeAway}</p><p className="muted">The same machine in the plant: {r.machine}, station {r.station}. {r.sharesCase ? 'The station shares the experiment\'s case.' : 'The station has its own cases.'}</p></div>
      <div className="summary-links"><Link className="touch-link" to={topicHref(r.id, 'experiment')}>Open the experiment</Link><Link className="touch-link" to={stationHref(r.id)}>Open station {r.station}</Link></div>
    </li>)}</ul>
    <p><Link className="primary-link" to={walkHref}>Walk the whole plant in one visit<ArrowRight size={16} aria-hidden="true" /></Link></p>{draftNote}</div>;
}

function Solved() {
  const m01 = rowById('M01')!;
  return <div className="summary-solved"><h2>Solved problems in Chapter 1</h2><p>Where a topic has worked examples and practice problems they are listed here with a link; the solutions stay in the topic.</p>
    <ul className="summary-list" data-testid="solved-list">{rows.map(r => <li key={r.id} className="panel"><div><h3>{r.id} {r.title}</h3>
      {r.id === 'M01' && has(m01, 'solve') ? <p>{worked.length} worked examples, each with a companion practice problem ({practice.length} in all).</p> : null}
      <NotWritten row={r} tab="solve" label={`Open the solved problems of ${r.id}`} /></div></li>)}</ul>{draftNote}</div>;
}

type Verdict = 'right' | 'wrong' | '';
function EndCheck() {
  const [picked, setPicked] = useState<Partial<Record<TopicKey, TopicKey>>>({});
  const verdict = (id: TopicKey): Verdict => (picked[id] === undefined ? '' : picked[id] === id ? 'right' : 'wrong');
  return <section aria-labelledby="check-h" data-testid="end-check"><h2 id="check-h">Match the machine to its idea</h2>
    <p>For each machine, choose the idea its station shows. This is practice only: no score, no time limit, and nothing is saved. Change an answer as often as you like.</p>
    <ol className="check-list">{checkOrder.map(id => { const r = rowById(id)!, v = verdict(id); return <li key={id} className="panel">
      <label htmlFor={'check-' + id}>{checkPrompt(r)}</label>
      <select id={'check-' + id} value={picked[id] ?? ''} onChange={e => setPicked(p => ({ ...p, [id]: e.target.value === '' ? undefined : (e.target.value as TopicKey) }))}>
        <option value="">Choose an idea</option>{rows.map(o => <option key={o.id} value={o.id}>{o.shows}</option>)}</select>
      <p role="status" className="check-feedback" data-testid={'check-feedback-' + id} data-verdict={v}>{v === 'right' ? checkRight(r) : v === 'wrong' ? checkWrong : ''}</p></li>; })}</ol>
    <Button onClick={() => setPicked({})}><RotateCcw size={16} aria-hidden="true" />Start again</Button></section>;
}
function Assessment() {
  const m01 = rowById('M01')!;
  return <div className="summary-assessment"><EndCheck />
    <section aria-labelledby="topic-assess-h"><h2 id="topic-assess-h">Each topic's own assessment</h2><p>Marked questions stay in their topics.</p>
      <ul className="summary-list" data-testid="assessment-list">{rows.map(r => <li key={r.id} className="panel"><div><h3>{r.id} {r.title}</h3>
        {r.id === 'M01' && has(m01, 'assessment') ? <p>{questions.length} questions.</p> : null}
        <NotWritten row={r} tab="assessment" label={`Open the assessment of ${r.id}`} /></div></li>)}</ul></section>{draftNote}</div>;
}

function Recap() {
  return <section className="summary-reading summary-recap"><h2>Chapter 1 in one page</h2>
    <p>For each topic: the key idea, the rule, and the station that shows it.</p>
    <div className="summary-grid" data-testid="recap-cards">{rows.map(r => <article key={r.id} className="panel" data-testid={'recap-' + r.id}>
      <h3>{r.id} {r.title}</h3>
      <dl className="recap-facts"><div><dt>Key idea</dt><dd>{r.takeAway}</dd></div><div><dt>Rule</dt><dd>{r.rule}</dd></div><div><dt>Station {r.station}: {r.stationName}</dt><dd>{r.shows}</dd></div></dl>
      <div className="summary-links"><Link className="touch-link" to={topicHref(r.id)}>Open {r.id}</Link><Link className="touch-link" to={stationHref(r.id)}>Open station {r.station}</Link></div>
    </article>)}</div>
    {draftNote}
    <div className="actions"><Button onClick={() => window.print()}><Printer size={16} aria-hidden="true" />Print the recap</Button><Link className="touch-link" to="/topics">Browse course topics</Link></div></section>;
}

export default function Lab({ section }: { section: SectionId }) {
  return <div className="summary-lesson" data-testid="lesson-content">
    {section === 'intro' && <Overview />}{section === 'concepts' && <Concepts />}
    {section === 'experiment' && <Experiments />}{section === 'solve' && <Solved />}
    {section === 'assessment' && <Assessment />}{section === 'summary' && <Recap />}
  </div>;
}
