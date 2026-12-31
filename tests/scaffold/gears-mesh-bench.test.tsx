// Shared drawing parts of the Gears topics: they draw what they are given and find nothing out for themselves.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GearOutline } from '../../src/shared/gears/GearOutline';
import { MeshBench } from '../../src/shared/gears/MeshBench';
import type { MeshBenchProps } from '../../src/shared/gears/MeshBench';
import { TurnArrow } from '../../src/shared/gears/TurnArrow';
import { gearOutline } from '../../src/shared/gears/toothOutline';

const spec = { teeth: 20, baseRadiusMm: 18.8, pitchRadiusMm: 20, tipRadiusMm: 22, rootRadiusMm: 17.5 }, outlineMm = gearOutline(spec);
const gear = (x: number) => ({ outlineMm, centreMm: [x, 5] as const, angleRad: 0.5, pitchMm: 20, baseMm: 18.8, tipMm: 22, rootMm: 17.5 });
const off = { pitchCircles: false, baseCircles: false, tipCircles: false, rootCircles: false, pitchPoint: false, lineOfAction: false };
const draw = (p: Partial<MeshBenchProps> = {}) => renderToStaticMarkup(<svg><MeshBench gear1={gear(0)} gear2={gear(40)} u={0.5} show={off} {...p} /></svg>);
const count = (html: string, part: string) => html.split(part).length - 1;

describe('GearOutline', () => {
  it('puts the gear at its centre with y up and turns it anticlockwise for a positive angle', () => {
    const html = renderToStaticMarkup(<GearOutline outlineMm={outlineMm} centreMm={[3, 5]} angleRad={Math.PI / 2} u={1} />);
    expect(html).toContain('translate(3 -5) rotate(-90)'); // the screen has y down, so anticlockwise is a negative SVG angle
    expect(html).not.toContain('data-painted');
    expect(html).not.toContain('data-circle');
  });
  it('paints one tooth, writes the label and draws only the circles it is given, at their radii', () => {
    const html = renderToStaticMarkup(<GearOutline outlineMm={outlineMm} centreMm={[0, 0]} angleRad={0} u={1} paintedTooth circles={{ pitchMm: 20, rootMm: 17.5 }} label="Driver" />);
    expect(count(html, 'data-painted')).toBe(1);
    expect(html).toContain('Driver');
    expect(html).toMatch(/data-circle="pitch"[^>]* r="20"/);
    expect(html).toMatch(/data-circle="root"[^>]* r="17.5"/);
    expect(count(html, 'data-circle')).toBe(2);
  });
  it('draws a ring as metal from the outline out to its rim', () => {
    const plain = renderToStaticMarkup(<GearOutline outlineMm={outlineMm} centreMm={[0, 0]} angleRad={0} u={1} />), ring = renderToStaticMarkup(<GearOutline outlineMm={outlineMm} centreMm={[0, 0]} angleRad={0} u={1} rimMm={30} />);
    expect(plain).not.toContain('A30 30');
    expect(ring).toContain('A30 30');
    expect(ring).toContain('fill-rule="evenodd"');
  });
});

describe('MeshBench', () => {
  it('draws two gears and the line of centres, and nothing that is switched off', () => {
    const html = draw({ pitchPointMm: [20, 5], lineOfAction: { n1Mm: [10, 0], n2Mm: [30, 10] } });
    expect(count(html, 'data-gear=')).toBe(2);
    expect(count(html, 'data-line="centres"')).toBe(1);
    for (const part of ['data-circle', 'data-pitch-point', 'data-line="action"', 'data-contact']) expect(html).not.toContain(part);
  });
  it.each([['pitchCircles', 'pitch'], ['baseCircles', 'base'], ['tipCircles', 'tip'], ['rootCircles', 'root']] as const)('%s shows that circle on both gears and no other', (key, name) => {
    const html = draw({ show: { ...off, [key]: true } });
    expect(count(html, `data-circle="${name}"`)).toBe(2);
    expect(count(html, 'data-circle')).toBe(2);
  });
  it('draws the pitch point where it is told, and not at all without a place for it', () => {
    expect(draw({ show: { ...off, pitchPoint: true }, pitchPointMm: [20, 5] })).toMatch(/data-pitch-point="true"><circle cx="20" cy="-5"/);
    expect(draw({ show: { ...off, pitchPoint: true } })).not.toContain('data-pitch-point');
  });
  it('draws the line of action thin, the contact stretch heavy, and a dot at each contact point', () => {
    const line = { n1Mm: [10, 0], n2Mm: [30, 10] } as const, on = { ...off, lineOfAction: true };
    expect(draw({ show: on, lineOfAction: line })).not.toContain('data-line="contact"');
    const html = draw({ show: on, lineOfAction: { ...line, firstContactMm: [15, 2.5], lastContactMm: [25, 7.5] }, contactPointsMm: [[16, 3], [22, 6]] });
    expect(html).toMatch(/<line x1="15" y1="-2.5" x2="25" y2="-7.5"[^>]*data-line="contact"/);
    expect(count(html, 'data-contact=')).toBe(2);
    expect(html).toContain('cx="22" cy="-6"');
  });
});

describe('TurnArrow', () => {
  const arrow = (sense: number) => renderToStaticMarkup(<TurnArrow centreMm={[0, 0]} radiusMm={10} sense={sense} u={1} />);
  it('is anticlockwise for a positive sense, clockwise for a negative one and absent at rest', () => {
    expect(arrow(3)).toContain('data-turn="anticlockwise"');
    expect(arrow(-3)).toContain('data-turn="clockwise"');
    expect(arrow(0)).toBe('');
    // Below the shaft an anticlockwise arrow runs from left to right.
    const ends = (html: string) => { const m = /d="M(\S+) \S+A10 10 0 0 \d (\S+) /.exec(html)!; return [+m[1]!, +m[2]!] as const; };
    expect(ends(arrow(1))[0]).toBeLessThan(ends(arrow(1))[1]);
    expect(ends(arrow(-1))[0]).toBeGreaterThan(ends(arrow(-1))[1]);
  });
});
