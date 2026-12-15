import type { ComponentType } from 'react';

// Contract for a topic's lazy Plant visit entry (master U7, chapter SSOT PV1-PV14).
// A topic that declares `plantVisit` in its manifest exports `loadPlant`, whose module
// has a default export of this type. The component reads the topic's own model through
// the shared session; it never owns a solver or a clock.
export interface PlantVisitProps {
  readonly topicId: string;
}
export type PlantVisitComponent = ComponentType<PlantVisitProps>;
