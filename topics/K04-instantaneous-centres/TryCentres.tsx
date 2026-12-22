// K04 Experiment: the three activities in order (the wheel, the rod's instantaneous centre, three centres in one line).
import { useState } from 'react';
import { TryBuild } from './TryBuild';
import { TryRodLine } from './TryRodLine';
import { TryWheel } from './TryWheel';

export function TryCentres() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  return step === 1 ? <TryWheel onNext={() => setStep(2)} /> : step === 2 ? <TryBuild onNext={() => setStep(3)} /> : <TryRodLine />;
}
