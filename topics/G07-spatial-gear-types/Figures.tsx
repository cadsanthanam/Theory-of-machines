// Still figures of the G07 written sections: the same drawings as the Experiment, with cases of the text.
import type { ReactNode } from 'react';
import { BEVEL, HELICAL, WORM } from './content';
import { BevelViews, HelicalViews, ShaftViews, WormViews } from './Rig';
import { LAYOUTS } from './view';

export const figures: Readonly<Record<string, ReactNode>> = {
  families: <div className="gear-figures"><ShaftViews layout={LAYOUTS.E1} caption="Parallel: the shafts run side by side in both views." /><ShaftViews layout={LAYOUTS.E3} caption="Meeting: the centre lines cross at the same distance across in both views." /><ShaftViews layout={LAYOUTS.E2} caption="Crossing without meeting: they cross from above, but the front view shows one above the other." /></div>,
  helical: <HelicalViews s={HELICAL.W1} />, bevel: <BevelViews s={BEVEL.W2} />, worm: <WormViews s={WORM.W3} />,
  layoutT1: <ShaftViews layout={LAYOUTS.T1} />, layoutT2: <ShaftViews layout={LAYOUTS.T2} />,
};
