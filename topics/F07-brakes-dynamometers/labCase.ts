// A worked example asks the lab for one of its activities. The request is kept until the Experiment has drawn it. Nothing is stored.
export type ActivityId = 'A001' | 'A002' | 'A003';

let asked: ActivityId | null = null;
export const askFor = (activity: ActivityId): void => { asked = activity; };
export const askedFor = (): ActivityId | null => asked;
export const clearAsked = (): void => { asked = null; };
