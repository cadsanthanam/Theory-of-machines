// The two rigs shared by the Chapter 2 topics (src/shared/kinematics): they draw the pose and sizes they are given and solve nothing, and each
// topic's thin wrapper passes its own preset. Markup is read as text; no browser.
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ReactElement } from 'react';
import { FourBarRig } from '../../src/shared/kinematics/FourBarRig';
import { ShaperRig } from '../../src/shared/kinematics/ShaperRig';
import { Rig as Rig1 } from '../../topics/K01-relative-velocity-four-bar/Rig';
import { PRESET as PRESET1, STAGE as STAGE1, SCALE_BAR_AT as BAR1, poseAt } from '../../topics/K01-relative-velocity-four-bar/view';
import { Rig as Rig3 } from '../../topics/K03-compound-linkage-velocity/Rig';
import { PRESET as SHAPER } from '../../topics/K03-compound-linkage-velocity/model';
import { at as velocities3 } from '../../topics/K03-compound-linkage-velocity/view';
import { Rig as Rig4 } from '../../topics/K04-instantaneous-centres/Rig';
import { FOUR, FOUR_STAGE, fourPose } from '../../topics/K04-instantaneous-centres/view';
import { Rig as Rig5 } from '../../topics/K05-four-bar-acceleration/Rig';
import { PRESET as PRESET5, STAGE as STAGE5, SCALE_BAR_AT as BAR5, poseAt as poseAt5 } from '../../topics/K05-four-bar-acceleration/view';
import { Rig as Rig7 } from '../../topics/K07-coriolis-acceleration/Rig';
import { at3 as accelerations7 } from '../../topics/K07-coriolis-acceleration/view';

const svg = (el: ReactElement) => renderToStaticMarkup(<svg>{el}</svg>);
const count = (markup: string, piece: string) => markup.split(piece).length - 1;
const tag = (markup: string, marker: string) => { const i = markup.indexOf(marker), from = markup.lastIndexOf('<', i); return markup.slice(from, markup.indexOf('>', i) + 1); };

describe('shared four-bar rig', () => {
  const pose = { A: [12, 34] as const, B: [70, 55] as const };
  const full = svg(<FourBarRig pose={pose} crankMm={36.5} frameMm={91} u={1} />);
  it('draws the sizes it is given: the pin circle at the crank length and the frame line to the second pivot', () => {
    expect(full).toContain('<circle cx="0" cy="0" r="36.5"');
    expect(full).toContain('x2="91" y2="0" stroke="var(--ground)"');
    expect(full).toContain('M84 12L91 0L98 12Z'); // the support under the second pivot
  });
  it('draws the pose it is given with y turned down, and solves nothing', () => {
    expect(tag(full, 'data-link="crank"')).toContain('x2="12" y2="-34"');
    expect(tag(full, 'data-link="rod"')).toContain('x1="12" y1="-34" x2="70" y2="-55"');
    expect(tag(full, 'data-link="rocker"')).toContain('x1="91" y1="0" x2="70" y2="-55"');
  });
  it('names the four joints, and marks the crank pin as the handle only when asked', () => {
    for (const name of ['O<tspan', '>A</text>', '>B</text>']) expect(full).toContain(name);
    expect(count(full, '<tspan')).toBe(2);
    expect(full).not.toContain('vel-handle-dot');
    expect(svg(<FourBarRig pose={pose} crankMm={36.5} frameMm={91} u={1} handle />)).toContain('data-testid="vel-handle-dot"');
  });
  it('draws one named link in the accent colour for a hint', () => {
    for (const id of ['crank', 'rod', 'rocker'] as const) {
      const m = svg(<FourBarRig pose={pose} crankMm={36.5} frameMm={91} u={1} highlight={id} />);
      expect(count(m, 'data-hint="on"')).toBe(1);
      expect(tag(m, `data-link="${id}"`)).toContain('stroke="var(--accent)"');
    }
    expect(full).not.toContain('data-hint');
  });
  it('crank only: no frame line, coupler, rocker, second pivot or their names', () => {
    const m = svg(<FourBarRig pose={pose} crankMm={36.5} frameMm={91} u={1} handle crankOnly />);
    expect(m).toContain('data-link="crank"');
    for (const gone of ['data-link="rod"', 'data-link="rocker"', '>B</text>', 'x2="91"']) expect(m).not.toContain(gone);
    expect(count(m, '<tspan')).toBe(1);
  });
  it('keeps the joint names at 13 screen pixels whatever the stage scale', () => {
    expect(svg(<FourBarRig pose={pose} crankMm={36.5} frameMm={91} u={2} />)).toContain('font-size="26"');
  });
});

describe('four-bar wrappers of K01, K04 and K05', () => {
  it('the three topics hold the same preset rig and the same stage', () => {
    expect([...FOUR]).toEqual([...PRESET1]);
    expect([...PRESET5]).toEqual([...PRESET1]);
    expect(FOUR_STAGE).toEqual(STAGE1);
    expect(STAGE5).toEqual(STAGE1);
    expect(BAR5).toEqual(BAR1);
  });
  it('each wrapper is the shared rig with its topic preset, at every tenth degree', () => {
    for (let deg = 0; deg < 360; deg += 10) {
      const pose = poseAt(deg)!;
      expect(fourPose(deg)).toEqual(pose);
      expect(poseAt5(deg)).toEqual(pose);
      const shared = svg(<FourBarRig pose={pose} crankMm={30} frameMm={80} u={0.7} handle />);
      expect(svg(<Rig1 pose={pose} u={0.7} handle />)).toBe(shared);
      expect(svg(<Rig4 pose={pose} u={0.7} handle />)).toBe(shared);
      expect(svg(<Rig5 pose={pose} u={0.7} handle />)).toBe(shared);
    }
  });
  it('the options pass through the wrappers', () => {
    const pose = poseAt(90)!;
    expect(svg(<Rig5 pose={pose} u={1} handle crankOnly />)).toBe(svg(<FourBarRig pose={pose} crankMm={30} frameMm={80} u={1} handle crankOnly />));
    expect(svg(<Rig1 pose={pose} u={1} highlight="rod" />)).toBe(svg(<FourBarRig pose={pose} crankMm={30} frameMm={80} u={1} highlight="rod" />));
    expect(svg(<Rig5 pose={pose} u={1} highlight="rocker" />)).toBe(svg(<FourBarRig pose={pose} crankMm={30} frameMm={80} u={1} highlight="rocker" />));
  });
});

describe('shared shaper rig', () => {
  const pose = { B: [60, 280] as const, P: [40, 170] as const, R: [300, 190] as const, e: [0.6, 0.8] as const };
  const m = svg(<ShaperRig pose={pose} dMm={210} rMm={90} LMm={190} railMm={[150, 380]} u={1} />);
  it('draws the sizes it is given: the pin circle about the crank centre and the rail at the height of the ram', () => {
    expect(m).toContain('<circle cx="0" cy="-210" r="90"');
    expect(m).toContain('<line x1="150" y1="-205" x2="380" y2="-205"');
    expect(m).toContain('<line x1="150" y1="-175" x2="380" y2="-175"');
  });
  it('draws the pose it is given with y turned down: crank to the pin, rod to the ram, the ram block on its pin', () => {
    expect(tag(m, 'data-link="crank"')).toContain('x1="0" y1="-210" x2="60" y2="-280"');
    expect(tag(m, 'data-link="rod"')).toContain('x1="40" y1="-170" x2="300" y2="-190"');
    expect(tag(m, 'data-testid="k03-ram"')).toContain('x="278" y="-200" width="44" height="20"');
  });
  it('runs the slotted lever from the pivot along the slot direction, 28 mm past the pin or the rod pin, whichever is farther', () => {
    const lever = tag(m, 'data-link="lever"'), reach = Math.hypot(60, 280) + 28;
    expect(lever).toContain(`x2="${0.6 * reach}" y2="${-0.8 * reach}"`);
    const short = svg(<ShaperRig pose={{ ...pose, B: [30, 40] }} dMm={210} rMm={90} LMm={190} railMm={[150, 380]} u={1} />);
    expect(tag(short, 'data-link="lever"')).toContain(`x2="${0.6 * 218}" y2="${-0.8 * 218}"`);
  });
  it('names the five joints, and marks the crank pin as the handle only when asked', () => {
    for (const name of ['O', 'C', 'B', 'P', 'R']) expect(m).toContain(`>${name}</text>`);
    expect(m).not.toContain('vel-handle-dot');
    expect(svg(<ShaperRig pose={pose} dMm={210} rMm={90} LMm={190} railMm={[150, 380]} u={1} handle />)).toContain('data-testid="vel-handle-dot"');
  });
});

describe('shaper wrappers of K03 and K07', () => {
  it('each wrapper is the shared rig with the shaper preset and the model pose in mm, at every tenth degree', () => {
    const mm = (p: readonly [number, number]) => [p[0] * 1000, p[1] * 1000] as const;
    for (let deg = 0; deg <= 360; deg += 10) {
      const v = velocities3(deg), a = accelerations7(deg);
      const shared = svg(<ShaperRig pose={{ B: mm(v.B!), P: mm(v.P!), R: mm(v.R!), e: v.e! }} dMm={SHAPER.dMm} rMm={SHAPER.rMm} LMm={SHAPER.LMm} railMm={[170, 360]} u={1.3} handle />);
      expect(svg(<Rig3 v={v} u={1.3} handle />)).toBe(shared);
      expect(svg(<Rig7 a={a} u={1.3} handle />)).toBe(shared);
      expect(svg(<Rig7 a={accelerations7(deg, true)} u={1.3} handle />)).toBe(shared); // the motor run the other way: the same position
    }
  });
  it('draw nothing where the model has no valid pose', () => {
    expect(svg(<Rig3 v={{ status: 'invalid-input', message: 'x' }} u={1} />)).toBe('<svg></svg>');
    expect(svg(<Rig7 a={{ status: 'invalid-input', message: 'x' }} u={1} />)).toBe('<svg></svg>');
  });
});
