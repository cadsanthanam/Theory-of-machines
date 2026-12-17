import type { ComponentType } from 'react';

// Contract for a topic's lazy Plant visit entry (master U7, chapter SSOT PV1-PV14).
// A topic that declares `plantVisit` in its manifest exports `loadPlant`, whose module
// has a default export of this type. The component reads the topic's own model through
// the shared session; it never owns a solver or a clock.
export interface PlantVisitProps {
  readonly topicId: string;
}
export type PlantVisitComponent = ComponentType<PlantVisitProps>;

/**
 * A station's setting: the lighting that matches its rendered backdrop (chapter SSOT R5). Pure data, so the shell can pass it
 * to the lazy stage without importing three.js. Without a setting the stage uses the shared studio map and a generic key light.
 */
export interface PlantSetting {
  /** Equirectangular .hdr that lights the machine; it is rendered from the same room as the backdrop, so reflections match. */
  readonly environment: string;
  /** Yaw of the map about the vertical axis, radians, so the windows in the map sit where the windows are in the backdrop. */
  readonly environmentRotation: number;
  /** One key light that is the sun of the backdrop: unit direction toward the sun (it shines at the scene origin), and the box its shadow covers. */
  readonly sun: { readonly toward: readonly [number, number, number]; readonly intensity: number; readonly box: readonly [left: number, right: number, top: number, bottom: number]; readonly far: number };
}
