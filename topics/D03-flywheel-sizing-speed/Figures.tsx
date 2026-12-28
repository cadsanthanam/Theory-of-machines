// The drawings and plots of the written pages of D03 (figure briefs of the manuscript) and the hints of the problems. All drawings are original.
// Every value comes from model.ts through view.ts and content.ts.
import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { DEG } from '../../src/shared/learning/authoring';
import { Button } from '../../src/shared/ui/Button';
import { CASES, HINTS, RIMS, items, practice, rimOf } from './content';
import { Hints } from './Hints';
import { FIGURES, lesson } from './lesson';
import { AlignedPlots, EnergyChart, GapChart, SpeedChart, SpeedNote } from './Plots';
import { RimDrawing } from './Rig';
import { LIGHT_INERTIA, PRESETS, SIZED_INERTIA, completed, energyPlot, fig, plain, readingAt, sig, solve, speedPlot } from './view';
import type { SpeedPlot } from './view';
import type { D03Run } from './model';

function Fig({ k, note, children }: { k: string; note?: ReactNode; children: ReactNode }) {
  return <figure className="gear-figure" data-figure={k}>{children}<figcaption>{FIGURES[k]!.title}.{note ? <> {note}</> : null}</figcaption></figure>;
}
const words = (k: string) => FIGURES[k]!.text;
const runOfCase = (id: 'P001' | 'P003' | 'P005' | 'P007' | 'P009' | 'P104'): D03Run => solve(CASES[id]).data as D03Run;
const light = () => completed({ ...PRESETS[2], inertiaKgM2: LIGHT_INERTIA });

/** The Overview's figure: the upper plot alone, until the learner has made a guess in the Experiment. */
function PairHidden() {
  // The Overview prints the figure's title above it, so there is no caption here.
  return <figure className="gear-figure" data-figure="energy-speed">
    <EnergyChart plot={energyPlot(completed(PRESETS[1]))} summary={words('energy-speed')} />
    <p className="d03-hidden">The speed plot is hidden until you have made your guess.</p>
  </figure>;
}

/** Energy above, speed below, over one angle axis. */
function Pair({ k, run, unit, markers, banner }: { k: string; run: D03Run; unit?: 'rad/s'; markers: boolean; banner?: string }) {
  const energy = energyPlot(run), speed = speedPlot(run, unit ? { unit } : {});
  return <Fig k={k} note={markers ? 'The upright lines join the energy peaks and lows to the fastest and slowest points; each happens twice in the turn.' : undefined}>
    <AlignedPlots plots={[
      { key: 'energy', y: energy.y, height: 210, node: <EnergyChart plot={energy} height={210} /> },
      { key: 'speed', y: speed.y, height: 230, node: <>{banner ? <p className="d03-banner">{banner}</p> : null}<SpeedChart plot={speed} markers={markers} summary={words(k)} /></> },
    ]} />
    <SpeedNote plot={speed} />
  </Fig>;
}

const OMEGA_WORDS = ['ω_max', 'ω_min', 'ω_mid'] as const;
function BandFigure({ k, omega }: { k: 'band' | 'band-case'; omega: boolean }) {
  const plot = speedPlot(k === 'band' ? completed(PRESETS[2]) : runOfCase('P001'));
  return <Fig k={k} note={omega ? 'C_s × ω_mid is the whole spread, from the line ω_min up to the line ω_max.' : undefined}>
    <SpeedChart plot={plot} markers={false} summary={words(k)} {...(omega ? { bandWords: OMEGA_WORDS } : {})} />
    <SpeedNote plot={plot} />
  </Fig>;
}
function TwoBandsFigure() {
  const sized = speedPlot(completed(PRESETS[2])), heavier = speedPlot(completed({ ...PRESETS[2], inertiaKgM2: 2 * SIZED_INERTIA }), { y: sized.y });
  return <Fig k="band-two" note="The shading is the band of the lighter of the two flywheels.">
    <SpeedChart plot={sized} name="Sized flywheel" other={{ name: 'Twice as heavy', plot: heavier }} markers={false} summary={words('band-two')} />
  </Fig>;
}

function EstimateFigure() {
  const plot = speedPlot(light(), { unit: 'rad/s' });
  return <Fig k="estimate">
    <SpeedChart plot={plot} estimate band={false} markers={false} summary={words('estimate')} />
    <GapChart plot={plot} />
  </Fig>;
}

/** Both curves of the worked example whose speed is given at 0°, read at the angle of the highest energy. */
function EstimateAngleFigure() {
  const run = runOfCase('P005'), plot: SpeedPlot = speedPlot(run, { unit: 'rad/s' });
  const top = (run.speedMaxAngleRad.valueSI!) / DEG, at = readingAt(run, top);
  return <Fig k="estimate-angle" note={`The marker is at ${sig(top)}°, the highest energy.`}>
    <SpeedChart plot={plot} estimate band={false} markers={false} summary={words('estimate-angle')} cursor={{ deg: top, values: [at.speedRadS!, at.estimateRadS!] }} />
  </Fig>;
}

function AverageFigure() {
  const plot = speedPlot(runOfCase('P007'), { unit: 'rad/s' });
  return <Fig k="average">
    <SpeedChart plot={plot} averages band={false} markers={false} height={260} summary={words('average')} />
  </Fig>;
}

function StallFigure({ k }: { k: 'stall' | 'stall-case' }) {
  const plot = speedPlot(runOfCase('P009'));
  return <Fig k={k}>
    <SpeedChart plot={plot} summary={words(k)} />
    <SpeedNote plot={plot} />
  </Fig>;
}

function RimFigure({ k }: { k: 'rim' | 'rim-case' }) {
  const rim = rimOf(RIMS.P011);
  const sizes = {
    meanRadiusM: RIMS.P011.meanRadiusM, meanRadiusText: `R = ${fig(RIMS.P011.meanRadiusM, 2)} m`, thicknessM: rim.thicknessM, widthM: rim.widthM,
    thicknessText: `${fig(1000 * rim.thicknessM, 2)} mm`, widthText: `${fig(1000 * rim.widthM, 1)} mm`,
  };
  return <Fig k={k} note="The wheel is drawn to scale; the section beside it is drawn larger.">
    <RimDrawing rim={sizes} label={words(k)} />
  </Fig>;
}

/** Puts a value into an input of the card around the figure, the way typing would. */
function answerWith(from: HTMLElement | null, id: string, value: string): void {
  const input = from?.closest('article')?.querySelector<HTMLInputElement>(`#${id}`);
  if (!input) return;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

/** A marker that the learner moves along the energy curve (by slider or keys) and can hand to the answer box. No highest point is marked. */
function MarkFigure() {
  const run = runOfCase('P104'), plot = energyPlot(run);
  const [deg, setDeg] = useState(0), box = useRef<HTMLDivElement>(null), energy = readingAt(run, deg).energyJ;
  const at = `${plain(deg)}°, where the stored energy is ${sig(energy)} J`;
  return <div ref={box}><Fig k="mark">
    <EnergyChart testId="d03-mark" plot={plot} markers={false} height={240} summary={`${words('mark')} The marker is at ${at}.`}
      cursor={{ deg, values: [energy], onMove: setDeg, label: 'Marker: crank angle', text: at }} />
    <div className="d03-row">
      <Button onClick={() => answerWith(box.current, 'D03-P104-angle', String(deg))} data-testid="d03-mark-use">Use {plain(deg)}° as my answer</Button>
      <span role="status">Marker at {at}.</span>
    </div>
  </Fig></div>;
}

const drawings: Readonly<Record<string, ReactNode>> = {
  [lesson.overview.figure]: <PairHidden />,
  'energy-speed-labelled': <Pair k="energy-speed-labelled" run={completed(PRESETS[1])} markers={false} banner="Speed rises when energy rises." />,
  band: <BandFigure k="band" omega />, 'band-two': <TwoBandsFigure />,
  markers: <Pair k="markers" run={completed(PRESETS[1])} markers />,
  estimate: <EstimateFigure />, stall: <StallFigure k="stall" />, rim: <RimFigure k="rim" />,
  'band-case': <BandFigure k="band-case" omega={false} />, 'speeds-light': <Pair k="speeds-light" run={light()} unit="rad/s" markers />,
  'estimate-angle': <EstimateAngleFigure />, average: <AverageFigure />, 'stall-case': <StallFigure k="stall-case" />, 'rim-case': <RimFigure k="rim-case" />,
  mark: <MarkFigure />,
};
/** The slot of a practice problem or a question: its drawing, if it has one, and then its hints. */
export const slotOf = (id: string): string => `slot-${id}`;
/** The figures by the keys of lesson.ts and content.ts, and the slot of every practice problem and question. */
export const figures: Readonly<Record<string, ReactNode>> = {
  ...drawings,
  ...Object.fromEntries(practice.map((p) => [slotOf(p.id), <Hints key={p.id} lines={HINTS[p.id]!} />])),
  ...Object.fromEntries(items.map((p) => [slotOf(p.id), <div key={p.id} className="d03-slot">{p.figure ? drawings[p.figure] : null}<Hints lines={HINTS[p.id]!} afterWrong solution={p.methods![0]!.steps} /></div>])),
};
