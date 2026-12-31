// The lighting of the engine exhibit's room, for the page that opens a station on it (src/shared/plant/contract.ts, PlantSetting): the light map of the
// rendered house behind the engine (assets/src/house.py) and the sun that casts its window patches. They travel with the backdrop.
// No three.js here: the page hands this to the stage before any 3D code is loaded.
import type { PlantSetting } from '../contract';
import environmentUrl from './assets/engine-house.hdr?gz';
import { LIGHT } from './engineView';

export const ENGINE_SETTING: PlantSetting = { environment: environmentUrl, environmentRotation: LIGHT.environmentRotation, sun: LIGHT.sun };
