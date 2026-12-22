// M03 lab (preview, DRAFT): the Experiment and the five written sections. Words in lesson.ts, numbers in content.ts (from model.ts), pages in Written.tsx.
// The JavaScript of the written pages loads on demand, so the Experiment does not wait for it. (lesson.css, with their styles, still loads here.)
import { Suspense, lazy } from 'react';
import type { SectionId } from '../../src/shared/catalogue';
import { TryFourBar } from './TryFourBar';
import './lesson.css';

const WrittenSection = lazy(() => import('./Written').then(m => ({ default: m.WrittenSection })));

export default function Lab({ section }: { section: SectionId }) {
  if (section === 'experiment') return <div className="fourbar-lesson" data-testid="lesson-content"><TryFourBar /></div>;
  // The lesson container appears together with its page, so nothing measures or reads an empty lesson while the page is on its way.
  return <Suspense fallback={<p role="status">Loading lesson…</p>}><WrittenSection section={section} /></Suspense>;
}
