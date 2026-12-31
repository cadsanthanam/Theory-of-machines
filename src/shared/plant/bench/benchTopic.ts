import { createContext } from 'react';

// The bench export must name the topic's model and content versions (master E2). They live in the topic manifest, which
// only the application may read (master A3), so the application provides them here for the route it renders.
export interface BenchTopicVersions {
  readonly id: string;
  /** Null where the manifest declares no model API. */
  readonly modelApiVersion: string | null;
  readonly contentVersion: string;
}
export const BenchTopic = createContext<BenchTopicVersions | null>(null);
