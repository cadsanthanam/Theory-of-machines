// A worked problem asks the lab for its drive (open or crossed). The request is kept until the Experiment has drawn it. Nothing is stored.
import type { Drive } from './model';

let asked: Drive | null = null;
export const askFor = (drive: Drive): void => { asked = drive; };
export const askedFor = (): Drive | null => asked;
export const clearAsked = (): void => { asked = null; };
