// A worked problem asks the lab for one of its activities. The request is kept until the Experiment has drawn it. Nothing is stored.
import type { ActivityId } from './view';

let asked: ActivityId | null = null;
export const askFor = (activity: ActivityId): void => { asked = activity; };
export const askedFor = (): ActivityId | null => asked;
export const clearAsked = (): void => { asked = null; };
