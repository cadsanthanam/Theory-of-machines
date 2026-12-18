// The primary Next link of a Plant station. It never leads to a section that is not written yet (audit A-17): see stationExit in plant-visit.ts.
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { stationExit } from './plant-visit';

export function StationNext({ topicId }: { topicId: string }) {
  const exit = stationExit(topicId);
  return <Link className="primary-link" data-testid="station-next" to={exit.path}>{exit.label}<ArrowRight size={16} aria-hidden="true" /></Link>;
}
