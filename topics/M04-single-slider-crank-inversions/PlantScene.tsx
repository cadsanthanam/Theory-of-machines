// 3D scene of station 4, the engine and pump house (chapter SSOT PV11, R2, R3, R5): the engine exhibit (src/shared/plant/engine/, also shown by station 1)
// driven by this station's session. The scene owns no solver and no clock: every pose comes from model.ts through MOTION (engineView.ts), and the stroke
// gauge with its ghost engine and step ticks is this station's own.
import { EngineRoom } from '../../src/shared/plant/engine/EngineScene';
import type { EngineFeed } from '../../src/shared/plant/engine/EngineScene';
import { MOTION } from './engineView';
import { engineSession } from './plantStore';
import { turnTo } from './station';

/** Station 4's own feed: the page session, plus the hand on the knob. A drag goes through the same turnTo as the slider and Play, so passing a dead centre by hand counts the same. */
const handFeed: EngineFeed = { get: engineSession.get, subscribe: engineSession.subscribe, turn: degrees => engineSession.set(turnTo(engineSession.get(), degrees)), motion: MOTION };

export default function PlantScene() {
  return <EngineRoom feed={handFeed} />;
}
