// A worked example asks the lab for one of its activities, with its load where it has one. The request is kept until the Experiment
// has drawn it. Nothing is stored.
import type { ActivityId } from './view';

export interface LabCase { readonly activity: ActivityId; readonly loadW?: number }
let asked: LabCase | null = null;
export const askFor = ({ activity, loadW }: LabCase): void => { asked = loadW === undefined ? { activity } : { activity, loadW }; };
export const askedFor = (): LabCase | null => asked;
export const clearAsked = (): void => { asked = null; };
