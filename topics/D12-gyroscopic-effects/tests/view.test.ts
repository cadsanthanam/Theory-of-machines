// D12 view: what the Experiment prints and draws. Printed numbers are compared with draft/fixtures.json (written without the model);
// the rest checks the sentences of the three activities and the two views.
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import extra from './content-reference.json';
import * as view from '../view';

const fx = (id: string) => file.fixtures.find((f) => f.id === `D12-${id}`)!;
const val = (id: string, ...path: (string | number)[]) => (path.reduce((o, k) => (o as Record<string | number, unknown>)[k], fx(id).expected as unknown) as { value: number }).value;

describe('Activity 1', () => {
  it('says how the wheel goes round at each spin, with the fixtures’ numbers', () => {
    expect(view.releaseSentence(3000)).toBe('It does not fall. It goes round the stand once every 3.62 s, anticlockwise seen from above: 16.6 rev/min.');
    for (const [rpm, id] of [[3000, 'F1'], [1500, 'F3']] as const) {
      const r = view.wheelRunOf(rpm);
      expect(r.turnPeriodS).toBeCloseTo(val(id, 'period'), 9);
      expect(r.precessionRevPerMin).toBeCloseTo(val(id, 'Omega_rpm'), 9);
    }
    expect(view.releaseSentence(1500)).toContain('once every 1.81 s');
    expect(view.releaseSentence(6000)).toContain('once every 7.25 s, anticlockwise seen from above: 8.28 rev/min.');
    expect(view.twoReleasesSentence(3000, 6000)).toBe('At 3000 rev/min it went round at 16.6 rev/min, at 6000 rev/min at 8.28 rev/min. More spin, slower turning: twice the spin, half the turning.');
    expect(view.formulaNumbers(3000)).toBe('Ω = m g d / (I ω), with m g d = 1.18 N·m and I = 0.00216 kg·m².');
  });
  it('tells how far a real wheel would dip', () => {
    for (const rpm of view.SPINS_RPM) expect(view.NOD_NOTE).toContain(`${Math.round(extra.values[`nod_${rpm}_deg`])}° at ${rpm}`);
  });
  it('turns the other way with the spin reversed, and is explored after two spins', () => {
    expect(view.REVERSED_WHEEL).toBe('Now it goes round clockwise seen from above.');
    expect(view.released([3000, 3000])).toBe(false);
    expect(view.released([3000, 1500])).toBe(true);
  });
});

describe('Activities 2 and 3', () => {
  it('says what each manoeuvre does', () => {
    expect(view.MANOEUVRES.map((m) => view.shipSentence(m))).toEqual([
      'Going straight, the rotor’s axis is not turned, so there is no gyroscopic couple.',
      'Turning to port, the rotor pushes the bow up.',
      'Turning to starboard, the rotor pushes the bow down.',
      'As the bow rises, the rotor swings the bow to starboard.',
      'As the bow falls, the rotor swings the bow to port.',
      'Rolling turns the rotor about its own axis. Its axis keeps its direction, so there is no gyroscopic couple.',
    ]);
    expect(view.shipExplored(['port', 'port'])).toBe(false);
    expect(view.shipExplored(['starboard', 'port'])).toBe(true);
  });
  it('gives the couple and the bearing loads of the fixtures, to three figures', () => {
    expect(view.coupleSentence('port')).toBe('4160 N·m on the rotor about +y and 4160 N·m on the ship about −y.');
    expect(view.bearingSentence('straight')).toBe('Each bearing carries 8830 N.');
    expect(view.bearingSentence('port')).toBe('Turning to port, the front bearing carries 6060 N and the back one 11 600 N.');
    expect(view.bearingSentence('starboard')).toBe('Turning to starboard, the front bearing carries 11 600 N and the back one 6060 N.');
    expect(view.bearingSentence('bow-rising')).toBe('1660 N on each bearing, sideways: the rotor pushes the front bearing to starboard and the back one to port.');
    expect(view.shipRun('port').downwardLoadFrontN).toBeCloseTo(val('F6', 'downwardFront'), 6);
    expect(view.shipRun('bow-rising').bearingCouplePairN).toBeCloseTo(val('F15', 'pair'), 6);
  });
  it('words the four cases of a reversed spin', () => {
    expect(view.reversalSentence('port', 1)).toBe('Turning to port, the rotor pushes the bow up.');
    expect(view.reversalSentence('port', -1)).toBe('Now the bow goes down. Reversing the spin reverses the couple.');
    expect(view.reversalSentence('starboard', -1)).toBe('Reverse both, and the bow rises again.');
    expect(view.reversalExplored([['port', 1]])).toBe(false);
    expect(view.reversalExplored([['port', -1]])).toBe(true);
    expect(view.eitherSeen([['port', -1]])).toBe(false);
    expect(view.eitherSeen([['starboard', 1], ['port', -1]])).toBe(true);
  });
});

describe('the arrows as a table', () => {
  const numbersOf = (row: readonly string[]) => row.slice(1, 4).map((x) => Number(x.replace('−', '-').replace(' ', '')));
  const three = (x: number) => Number(x.toPrecision(3));
  const at = (id: string, key: string, i: number) => (fx(id).expected as unknown as Record<string, { value: number[] }>)[key]!.value[i]!;
  it('lists the ship’s vectors and the pushes on its bearings, as the fixtures have them', () => {
    const port = view.shipRows('port');
    expect(numbersOf(port[0]!)).toEqual([three(at('F6', 'H', 0)), 0, 0]);
    expect(numbersOf(port[2]!)).toEqual([0, three(val('F6', 'size')), 0]);
    expect(numbersOf(port[3]!)).toEqual([0, -three(val('F6', 'size')), 0]);
    expect(numbersOf(port[4]!)).toEqual([0, 0, -three(val('F6', 'downwardFront'))]);
    expect(numbersOf(port[5]!)).toEqual([0, 0, -three(val('F6', 'downwardBack'))]);
    expect([port[2]![6], port[4]![6], port[5]![6]]).toEqual(['port (+y)', 'down', 'down']);
    const rising = view.shipRows('bow-rising');
    expect(numbersOf(rising[2]!)).toEqual([0, 0, three(val('F15', 'size'))]);
    expect(numbersOf(rising[4]!)[1]).toBe(-three(val('F15', 'pair')));
    expect([rising[4]![6], rising[5]![6]]).toEqual(['to starboard and down', 'to port and down']);
    expect(view.shipRows('rolling')[2]![6]).toContain('Not defined');
  });
  it('lists the three vectors of the wheel', () => {
    const rows = view.standRows(3000, 1, 0);
    expect(numbersOf(rows[0]!)).toEqual([three(view.wheelRunOf(3000).angularMomentumSize), 0, 0]);
    expect(numbersOf(rows[1]!)).toEqual([0, three(val('F1', 'weightCouple')), 0]);
    expect(rows[2]![3]).toBe(String(view.wheelRunOf(3000).precessionRateRadPerS.toPrecision(3)));
    expect(rows[2]![6]).toBe('up (+z)');
    expect(view.standRows(3000, -1, 0)[0]![6]).toBe('along the axle, toward the pivot');
  });
  it('fills the four cases only as they are tried', () => {
    expect(view.fourCases([]).map((r) => r[3])).toEqual(['not tried yet', 'not tried yet', 'not tried yet', 'not tried yet']);
    expect(view.fourCases([['port', 1], ['port', -1], ['starboard', 1], ['starboard', -1]]).map((r) => r[3])).toEqual(['rises', 'falls', 'falls', 'rises']);
  });
  it('says when the minute is over, and what the two views show', () => {
    expect(view.endSentence(3000)).toBe(`The wheel has been round the stand ${Math.floor(60 / val('F1', 'period'))} times in a minute. Press Reset this to start again.`);
    expect(view.altText('port')).toBe('Spin arrow forward, 83 100 N·m·s. Turn about the vertical, 0.0500 rad/s. Couple on the rotor 4160 N·m about +y; the ship is pushed bow up.');
    expect(view.altText('straight')).toContain('The axis is not turned');
    expect(view.altText('rolling')).toContain('No gyroscopic couple.');
  });
});

describe('the drawings', () => {
  it('see x and y from above, x and z from starboard, and nothing of an arrow that points at the viewer', () => {
    const r = view.shipRun('port');
    expect(view.arrowIn(view.fromAbove, r.angularMomentum.vector)).toEqual([1, 0]);
    expect(view.arrowIn(view.fromAbove, r.activeCouple.vector)).toEqual([0, 1]);
    expect(view.arrowIn(view.fromStarboard, r.precession.vector)).toEqual([0, 1]);
    expect(view.arrowIn(view.fromStarboard, r.activeCouple.vector)).toBeNull();
  });
  it('carries the wheel round at the model’s rate', () => {
    const T = view.wheelRunOf(3000).turnPeriodS, quarter = view.wheelAt(3000, T / 4);
    expect(quarter.wheelCentreM[1]).toBeCloseTo(0.1, 12);
    expect(quarter.angularMomentum[0]).toBeCloseTo(0, 9);
    expect(view.wheelAt(3000, T / 4, -1).wheelCentreM[1]).toBeCloseTo(-0.1, 12);
  });
});
