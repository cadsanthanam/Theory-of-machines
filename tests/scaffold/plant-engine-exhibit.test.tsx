// The engine exhibit (src/shared/plant/engine) is shown by two Plant stations: station 4 (M04, the engine) and station 1 (M01, its joints). The exhibit is
// presentation only; each station passes it the poses it takes from the M04 model. These tests hold the two stations to one engine, and the shared flat
// drawing to the markup it had while it was part of the M04 lesson. Markup is read as text; no browser.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { EngineSchematic } from '../../src/shared/plant/engine/EngineSchematic';
import { endsPassed } from '../../src/shared/plant/engine/engineView';
import * as exhibit from '../../src/shared/plant/engine/engineView';
import * as station1 from '../../topics/M01-links-joints/station';
import { Stage } from '../../topics/M04-single-slider-crank-inversions/TrySliderCrank';
import * as view4 from '../../topics/M04-single-slider-crank-inversions/engineView';
import * as station4 from '../../topics/M04-single-slider-crank-inversions/station';

const sha = (text: string) => createHash('sha256').update(text).digest('hex');

describe('stations 1 and 4 show one engine', () => {
  it('station 1 uses the crank station 4 starts on and the same rod', () => {
    expect(station1.CRANK_MM).toBe(station4.START_CRANK);
    expect(station1.ENGINE_ROD_MM).toBe(station4.ROD_MM);
    expect(station1.MOTION.rodMm).toBe(view4.MOTION.rodMm);
  });
  it('both stations give the exhibit the same pose at every crank angle, and the same two ends of the piston\'s travel', () => {
    for (let deg = 0; deg <= 360; deg += 3) {
      expect(station1.poseMm(deg), `${deg} degrees`).toEqual(view4.poseMm(station4.START_CRANK, deg));
      expect(station1.MOTION.pose(station1.CRANK_MM, deg)).toEqual(view4.MOTION.pose(station4.START_CRANK, deg));
    }
    expect(station1.INNER_MM).toBe(station4.innerMm(station4.START_CRANK));
    expect(station1.OUTER_MM).toBe(station4.outerMm(station4.START_CRANK));
  });
  it('only station 4 passes a stroke gauge: station 1 never shows the stroke', () => {
    expect(station1.MOTION.gauge).toBeUndefined();
    expect(view4.MOTION.gauge).toBeTypeOf('function');
  });
  it('both stations read the camera, the engine frame and the light from the exhibit', () => {
    expect(view4.VIEW).toBe(exhibit.VIEW); expect(view4.HOME).toBe(exhibit.HOME); expect(view4.ENGINE).toBe(exhibit.ENGINE); expect(view4.LIGHT).toBe(exhibit.LIGHT);
    expect(view4.project).toBe(exhibit.project); expect(view4.toScene).toBe(exhibit.toScene); expect(view4.CYLINDER_WALLS).toBe(exhibit.CYLINDER_WALLS);
  });
});

describe('the exhibit\'s flat drawing', () => {
  it('draws the same picture for station 1\'s still-image view as the M04 stage does for the 40 mm crank', () => {
    for (const deg of [0, 17, 60, 90, 135, 180, 270, 359]) {
      const fromStation1 = renderToStaticMarkup(<EngineSchematic {...station1.schematicAt(deg)} />);
      const fromStation4 = renderToStaticMarkup(<Stage x={station4.inputOf(station4.START_CRANK)} run={station4.runFor(station4.START_CRANK)} deg={deg} />);
      expect(fromStation1, `${deg} degrees`).toBe(fromStation4);
    }
  });
  it('is unchanged by the move out of the M04 lesson: the markup of the 40 mm crank at 60 degrees, and of all three cranks at eight angles', () => {
    // Three changes of wording since then are undone here before the comparison: the accessible name says piston and cylinder, the length of the stroke waits until
    // both ends have been seen, and a line for screen readers follows the picture. Every shape, position and number must still be the recorded one.
    const at = (crank: number, deg: number) => {
      const html = renderToStaticMarkup(<Stage x={station4.inputOf(crank)} run={station4.runFor(crank)} deg={deg} />), length = `Stroke ${station4.strokeMm(crank)} mm`;
      const before = html.replace('piston in a fixed cylinder.', `slider on a fixed guide. ${length}.`).replace('>Stroke</text>', `>${length}</text>`);
      return before.slice(0, before.indexOf('</svg>') + '</svg>'.length);
    };
    // Recorded from the stage as it was in topics/M04-single-slider-crank-inversions/TrySliderCrank.tsx at 2f8ea5d, before the drawing became shared.
    expect(sha(at(40, 60))).toBe('fdb6e4a2e48e7eb3bab1749ba78a02199f93f5ac027b08e393f12e0953de7b54');
    expect(sha([30, 40, 50].flatMap(c => [0, 17, 60, 90, 135, 180, 270, 359].map(d => at(c, d))).join('\n'))).toBe('f0ccc3e5089f9a1e6d39582b6c223d3e9109b980b140b6e166507a39f84be13f');
  });
  it('names the lengths it is given and solves nothing, in the words of the lessons: a piston in a cylinder, with no length for the stroke yet', () => {
    const html = renderToStaticMarkup(<EngineSchematic crankMm={25} rodMm={90} a={[0, 25]} b={[86.5, 0]} xMin={65} xMax={115} strokeMm={50} />);
    expect(html).toContain('aria-label="Slider-crank: crank 25 mm turns about a fixed pivot, rod 90 mm, piston in a fixed cylinder."');
    expect(html).toContain('>Stroke</text>'); expect(html).not.toMatch(/50 mm/); expect(html).not.toMatch(/slider on|guide/);
    expect(html).toContain('<circle cx="0" cy="0" r="25"'); expect(html).toContain('>90</text>');
    expect(html).toContain('class="sc-stage"');
  });
  it('counts an end when the crank reaches or passes it, either way round, and not when it leaps over it', () => {
    const none = { out: false, in: false }, out = { out: true, in: false }, inn = { out: false, in: true };
    for (const [from, to, want] of [[60, 61, none], [10, 350, out], [350, 10, out], [5, 0, out], [359, 360, out], [170, 190, inn], [-170, 170, inn], [60, 180, inn], [60, 0, out], [90, 270, none],
      [20, 40, none], [359, 60, none], [300, 60, none]] as const) expect(endsPassed(from, to), `${from} to ${to}`).toEqual(want);
  });
});

describe('the floating panel', () => {
  it('and the button that brings it back are filled with the surface colour, with the text colour on it', () => {
    const css = readFileSync('src/shared/plant/engine/exhibit.css', 'utf8');
    for (const name of ['plant-panel', 'plant-reopen']) {
      const rules = [...css.matchAll(new RegExp(`\\.${name}\\{([^}]*box-shadow[^}]*)\\}`, 'g'))].map(m => m[1]!);
      expect(rules, name).toHaveLength(1);
      expect(rules[0], name).toContain('background:var(--surface);color:var(--text)');
    }
  });
});

describe('the exhibit is presentation only (master SSOT P2, A3)', () => {
  it('no file of the exhibit names a topic or the M04 model in an import: positions come in through EngineMotion and the schematic\'s props', () => {
    const dir = 'src/shared/plant/engine/', code = readdirSync(dir).filter(f => /\.(ts|tsx|css)$/.test(f));
    expect(code.sort()).toEqual(['EngineScene.tsx', 'EngineSchematic.tsx', 'engineView.ts', 'exhibit.css', 'geometry.ts', 'schematic.css', 'setting.ts']);
    for (const f of code) {
      const imports = [...readFileSync(dir + f, 'utf8').matchAll(/(?:from|import)\s+['"]([^'"]+)['"]/g)].map(m => m[1]!);
      for (const spec of imports) expect(spec, f).not.toMatch(/topics|\/model|src\/app/);
    }
  });
});
