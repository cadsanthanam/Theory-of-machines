import { createContext, useContext } from 'react';
import type { Rung } from './rungs';

// The rung the stage is drawing at, for a station's scene (a context made inside the canvas by PlantStage). A scene reads it to leave out
// what only the Full rung can afford: the shadow plane, and the lighting map that bare metal needs. No three.js import.
export const RungContext = createContext<Exclude<Rung, 'poster'>>('full');
export const useRung = () => useContext(RungContext);
