// The shared stage for trains of gears, and the drawing angle for a pitch point in any direction.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GearStage, StageBadge } from '../../src/shared/gears/GearStage';
import type { StageGear } from '../../src/shared/gears/GearStage';
import { meshedDrawAngleRad } from '../../src/shared/gears/meshedAngle';
import { drivenDrawAngleRad, gearOutline } from '../../src/shared/gears/toothOutline';

/** Distance from a tooth centre line, in teeth: 0 on a tooth, 0.5 in the middle of a space. */
const fromTooth = (drawAngle: number, direction: number, z: number) => { const t = ((direction - drawAngle) * z) / (2 * Math.PI); return Math.abs(t - Math.round(t)); };

describe('meshedDrawAngleRad', () => {
  const directions = [0, 0.7, Math.PI / 2, Math.PI, -2.1];
  it.each(['external', 'internal'] as const)('%s: a tooth of the driver at the pitch point meets the middle of a space, wherever the pitch point is', (mesh) => {
    for (const beta of directions) for (const [z1, z2] of [[18, 45], [17, 60], [20, 41]] as const) {
      const angle2 = meshedDrawAngleRad(beta, z1, z2, mesh, beta); // tooth 0 of the driver points at the pitch point
      // Seen from an external driven gear the pitch point is the other way. A ring's own solid tooth is on tooth 0, so its space is half a pitch away too.
      expect(fromTooth(angle2, mesh === 'external' ? beta + Math.PI : beta, z2)).toBeCloseTo(0.5, 9);
    }
  });
  it('a gear that meshes with two neighbours stays in a space of both while the row turns, also when the row is bent', () => {
    const phase = (angle: number, direction: number, z: number) => ((direction - angle) * z) / (2 * Math.PI), half = (x: number) => Math.abs(x - Math.floor(x) - 0.5);
    for (const [first, second, inRing] of [[0, 1.1, 2.3], [0.7, -0.9, Math.PI], [-2.1, 3, 0.4]] as const) for (const turn of [0, 0.05, 2.2, 300]) { // up to 48 turns
      const a = 0.31 + turn, b = meshedDrawAngleRad(a, 20, 35, 'external', first), c = meshedDrawAngleRad(b, 35, 50, 'external', second), ring = meshedDrawAngleRad(b, 35, 90, 'internal', inRing);
      expect(half(phase(a, first, 20) + phase(b, first + Math.PI, 35))).toBeLessThan(1e-9); expect(half(phase(b, second, 35) + phase(c, second + Math.PI, 50))).toBeLessThan(1e-9); expect(half(phase(ring, inRing, 90) - phase(b, inRing, 35))).toBeLessThan(1e-9);
    }
  });
  it('turns the driven gear by the ratio of the teeth, and equals the one-pair rule for a pitch point on +x', () => {
    for (const mesh of ['external', 'internal'] as const) for (const beta of directions) {
      const turned = meshedDrawAngleRad(1.3, 20, 50, mesh, beta) - meshedDrawAngleRad(0.3, 20, 50, mesh, beta);
      expect(turned).toBeCloseTo(mesh === 'external' ? -0.4 : 0.4, 12);
    }
    expect(meshedDrawAngleRad(0.4, 18, 45, 'external', 0)).toBe(drivenDrawAngleRad(0.4, 18, 45, 'external'));
  });
});

describe('GearStage', () => {
  const outlineMm = gearOutline({ teeth: 20, baseRadiusMm: 18.8, pitchRadiusMm: 20, tipRadiusMm: 22, rootRadiusMm: 17.5 });
  const gear = (id: string, x: number, more: Partial<StageGear> = {}): StageGear => ({ id, outlineMm, centreMm: [x, 5], angleRad: 0.5, pitchMm: 20, ...more });
  const count = (html: string, part: string) => html.split(part).length - 1;
  it('draws the gears in the order given, at their places, with y up', () => {
    const html = renderToStaticMarkup(<GearStage gears={[gear('back', 0), gear('middle', 40), gear('front', 80)]} u={0.5} />), at = [0, 40, 80].map((x) => html.indexOf(`translate(${x} -5)`));
    expect(at.every((i) => i > 0)).toBe(true); expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(html).not.toContain('data-circle'); expect(html).not.toContain('data-painted');
  });
  it('draws the pitch circles after every gear, and the caller\'s marks last', () => {
    const html = renderToStaticMarkup(<GearStage gears={[gear('a', 0, { paintedTooth: true }), gear('b', 40, { rimMm: 30 })]} u={0.5} pitchCircles><g data-mark="own" /></GearStage>);
    expect(count(html, 'data-circle="pitch"')).toBe(2); expect(count(html, 'data-painted')).toBe(1);
    expect(html.indexOf('data-circle')).toBeGreaterThan(html.lastIndexOf('data-gear')); expect(html.indexOf('data-mark')).toBeGreaterThan(html.lastIndexOf('data-circle'));
    expect(html).toContain('M30 0A30 30'); // the ring's rim
  });
  it('writes a badge with its text', () => { expect(renderToStaticMarkup(<StageBadge atMm={[3, 5]} text="1, 3" u={1} />)).toMatch(/data-badge="1, 3".*y="-15".*>1, 3</); });
});
