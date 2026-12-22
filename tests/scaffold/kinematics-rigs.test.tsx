// The two rigs shared by the Chapter 2 topics (src/shared/kinematics): they draw the pose and sizes they are given and solve nothing, and each
// topic's thin wrapper passes its own preset. Markup is read as text; no browser.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ReactElement } from 'react';
import { FourBarRig } from '../../src/shared/kinematics/FourBarRig';
import { ShaperRig } from '../../src/shared/kinematics/ShaperRig';
import { Rig as Rig1 } from '../../topics/K01-relative-velocity-four-bar/Rig';
import { DEG as DEG1, FRAME_MM as FRAME1, PRESET as PRESET1, SLOW as SLOW1, STAGE as STAGE1, SCALE_BAR_AT as BAR1, poseAt } from '../../topics/K01-relative-velocity-four-bar/view';
import { Rig as Rig3 } from '../../topics/K03-compound-linkage-velocity/Rig';
import { PRESET as SHAPER } from '../../topics/K03-compound-linkage-velocity/model';
import { RAIL_MM as RAIL3, at as velocities3 } from '../../topics/K03-compound-linkage-velocity/view';
import { Rig as Rig4 } from '../../topics/K04-instantaneous-centres/Rig';
import { DEG as DEG4, FOUR, FOUR_STAGE, fourPose } from '../../topics/K04-instantaneous-centres/view';
import { Rig as Rig5 } from '../../topics/K05-four-bar-acceleration/Rig';
import { DEG as DEG5, FRAME_MM as FRAME5, PRESET as PRESET5, SLOW as SLOW5, STAGE as STAGE5, SCALE_BAR_AT as BAR5, poseAt as poseAt5 } from '../../topics/K05-four-bar-acceleration/view';
import { Rig as Rig7 } from '../../topics/K07-coriolis-acceleration/Rig';
import { RAIL_MM as RAIL7, at3 as accelerations7 } from '../../topics/K07-coriolis-acceleration/view';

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
  it('the constants K04 and K05 hold as their own copies equal the ones of K01', () => {
    expect(DEG4).toBe(DEG1);
    expect(DEG5).toBe(DEG1);
    expect(SLOW5).toBe(SLOW1);
    expect(FRAME5).toBe(FRAME1);
    expect(FRAME5).toBe(PRESET5[3]);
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
  it('the two topics hold the same rail ends', () => { expect([...RAIL7]).toEqual([...RAIL3]); });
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

// Every line, radius, offset and label of the two shared rigs, at fixed poses typed here (no model). Five topics draw with these files, so a change to either
// must be meant: if one of these fails after an intended change to a shared rig, look at K01, K03, K04, K05 and K07 in the browser and then replace the value.
describe('the drawing of each shared rig is pinned', () => {
  const sha = (el: ReactElement) => createHash('sha256').update(svg(el)).digest('hex');
  const four = { A: [12, 34] as const, B: [70, 55] as const }, low = { A: [-20.5, -22] as const, B: [61, 48.25] as const };
  const up = { B: [60, 280] as const, P: [40, 170] as const, R: [300, 190] as const, e: [0.6, 0.8] as const };
  const left = { B: [-56, 192] as const, P: [-50.4, 172.8] as const, R: [210, 180] as const, e: [-0.28, 0.96] as const };
  const near = { B: [60, 80] as const, P: [108, 144] as const, R: [330, 180] as const, e: [0.6, 0.8] as const };
  it('four-bar rig: plain, with handle and a hinted rod at another scale, and crank only', () => {
    expect(sha(<FourBarRig pose={four} crankMm={36.5} frameMm={91} u={1} />)).toBe('0fc6c84447e64b9b9d26324b9ec5d82c2712dac9ab55d36292355d5e437545d1');
    expect(sha(<FourBarRig pose={low} crankMm={30} frameMm={80} u={0.7} handle highlight="rod" />)).toBe('e639b3e16daaf4e9d09482ba8cbb9a8e9ea04f77add6c6b4d1fb16faea132a8f');
    expect(sha(<FourBarRig pose={four} crankMm={30} frameMm={80} u={1.3} handle crankOnly />)).toBe('247fe68ccd7169c130f89fdd2f46cafb6355256f46622d593061405e15b402f5');
  });
  it('shaper rig: lever to the right, lever to the left with the handle, and the pin nearer the pivot than the rod pin', () => {
    expect(sha(<ShaperRig pose={up} dMm={210} rMm={90} LMm={190} railMm={[150, 380]} u={1} />)).toBe('f8d690c38bacbfee030fd640ff654523300a6e7ffcca362f3570ae23c61fed7a');
    expect(sha(<ShaperRig pose={left} dMm={200} rMm={100} LMm={180} railMm={[170, 360]} u={0.7} handle />)).toBe('503cc5c7b7183545d769a62596edcda7b761f76f5221647bdd81e837ac90cef8');
    expect(sha(<ShaperRig pose={near} dMm={200} rMm={100} LMm={180} railMm={[170, 360]} u={1.3} handle />)).toBe('dcb6114bb9dd669e556977be92a824039ede320458b077d11ab9f17d91efc2a9');
  });
  it('shaper rig, in words: the block is turned to lie along the slot, the slot stops 14 mm short of the lever end, and the name of P sits on the side the lever leans from', () => {
    const right = svg(<ShaperRig pose={up} dMm={210} rMm={90} LMm={190} railMm={[150, 380]} u={1} />), leaning = svg(<ShaperRig pose={left} dMm={200} rMm={100} LMm={180} railMm={[170, 360]} u={1} />);
    expect(right).toContain(`transform="rotate(${(Math.atan2(-280, 60) * 180) / Math.PI} 60 -280)"`);
    const reach = Math.hypot(60, 280) + 28;
    expect(right).toContain(`x1="36" y1="-48" x2="${0.6 * (reach - 14)}" y2="${-0.8 * (reach - 14)}" stroke="var(--stage)" stroke-width="4"`);
    expect(right).toContain('<text x="54" y="-152"'); // P at (40, -170): 14 to the right, 18 below
    expect(leaning).toContain(`<text x="${-50.4 - 14}" y="${-172.8 + 18}"`); // lever to the left: 14 to the left
  });
});
