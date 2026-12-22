// The case envelope on the M03 Experiment route (master U1, E1, S2; topic SSOT 2.1, 2.2 and 2B): base64url of UTF-8 canonical JSON of the
// S2 snapshot, capped at 2048 characters, every field checked, and nothing taken from a payload that fails any check.
// The expected payloads here are built with Node's own Buffer and a sorter written in this file, not with the codec under test.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CASE_CAP, CASE_IDENTITY, CASE_PARAM, SAMPLE_STEP_RAD, caseFor, decodeCase, encodeCase, experimentPathFor, inputOf, lengthSets, openingFor, startCase, stationCase, stationExperimentPath } from '../experimentCase';
import type { CaseRefusal, ExperimentCase } from '../experimentCase';
import { validateInput } from '../model';
import { practice, questions, worked } from '../content';

type Json = Record<string, unknown>;
const sorted = (v: unknown): string => Array.isArray(v) ? `[${v.map(sorted).join(',')}]`
  : v !== null && typeof v === 'object' ? `{${Object.keys(v).sort().map(k => `${JSON.stringify(k)}:${sorted((v as Json)[k])}`).join(',')}}`
    : JSON.stringify(v);
const pack = (text: string | Uint8Array): string => Buffer.from(text as string, 'utf8').toString('base64url');
const packed = (v: unknown): string => pack(sorted(v));

// The station's case written out by hand: the 30, 60, 70, 80 mm links in metres, the 80 mm link (4) fixed, the 30 mm link (1) as input.
const STATION_JSON = '{"conventionId":"planar-ccw-x-right-y-up","modelId":"M03-planar-four-bar-exact","modelVersion":"1.0.0-draft",'
  + '"parametersSI":{"branch":1,"couplerU":0.5,"couplerV":0,"groundIndex":4,"inputIndex":1,"lengthsSI":[0.03,0.06,0.07,0.08]},'
  + '"schemaVersion":1,"solverConfig":{"sampleStepRad":0.017453292519943295},"topicId":"M03"}';
const good = (): { [k: string]: unknown; parametersSI: Json; solverConfig: Json } => JSON.parse(STATION_JSON) as { parametersSI: Json; solverConfig: Json };
const withTop = (change: (o: ReturnType<typeof good>) => void) => { const o = good(); change(o); return packed(o); };
const withParams = (change: (p: Json) => void) => withTop(o => change(o.parametersSI));
const refusalOf = (payload: string): CaseRefusal | 'accepted' => { const d = decodeCase(payload); return d.ok ? 'accepted' : d.refusal; };
const all: ExperimentCase[] = lengthSets.flatMap(s => [1, 2, 3, 4].map(ground => ({ setId: s.id, ground })));
const STATION: ExperimentCase = { setId: 'grashof', ground: 4 };

describe('M03 case envelope: what is written', () => {
  it('the station link carries the hand-written snapshot, base64url of its UTF-8 bytes, on the Experiment route', () => {
    expect(stationCase()).toEqual(STATION);
    expect(encodeCase(STATION)).toBe(pack(STATION_JSON));
    expect(encodeCase(STATION)).toHaveLength(424);
    expect(CASE_PARAM).toBe('case');
    expect(stationExperimentPath()).toBe(`/lab/M03/experiment?case=${pack(STATION_JSON)}`);
    expect(experimentPathFor(STATION)).toBe(stationExperimentPath());
    expect(decodeCase(pack(STATION_JSON))).toEqual({ ok: true, value: STATION });
    expect(openingFor(pack(STATION_JSON))).toEqual({ start: STATION, unknown: false });
  });

  it('identity, versions and the solver step are the model\'s own (topic SSOT 2.1, 2.2; the frozen fixture header)', () => {
    const fixtures = JSON.parse(readFileSync('topics/M03-four-bar/tests/fixtures.json', 'utf8')) as Json;
    for (const key of ['modelId', 'modelVersion', 'schemaVersion', 'conventionId'] as const) expect(CASE_IDENTITY[key]).toBe(fixtures[key]);
    expect(CASE_IDENTITY.topicId).toBe('M03');
    expect(SAMPLE_STEP_RAD).toBe(Math.PI / 180);
    expect(CASE_CAP).toBe(2048);
  });

  it('every case of the Experiment makes the round trip, in one spelling each, inside the cap and in the URL-safe alphabet', () => {
    expect(all).toHaveLength(12);
    const seen = new Set<string>();
    for (const c of all) {
      const payload = encodeCase(c), text = Buffer.from(payload, 'base64url').toString('utf8'), snapshot = JSON.parse(text) as ReturnType<typeof good>;
      expect(decodeCase(payload)).toEqual({ ok: true, value: c });
      expect(caseFor(payload)).toEqual(c);
      expect(payload).toMatch(/^[A-Za-z0-9_-]+$/);
      expect(payload.length).toBeLessThanOrEqual(CASE_CAP);
      expect(text).toBe(sorted(snapshot)); // canonical: sorted keys, no spaces
      // The parameters are the model's input in SI: metres on the whole-millimetre grid, and a valid input of the model.
      const mm = lengthSets.find(s => s.id === c.setId)!.mm, x = inputOf(mm, c.ground);
      expect(snapshot.parametersSI).toEqual({ lengthsSI: mm.map(l => l / 1000), groundIndex: c.ground, inputIndex: x.inputIndex, branch: 1, couplerU: 0.5, couplerV: 0 });
      expect(validateInput(x)).toBeNull();
      expect(Object.keys(snapshot).sort()).toEqual(['conventionId', 'modelId', 'modelVersion', 'parametersSI', 'schemaVersion', 'solverConfig', 'topicId']);
      seen.add(payload);
    }
    expect(seen.size).toBe(12);
    // No notes, scores or personal data: nothing in the envelope but the snapshot's own keys (master U1, E1).
    expect(STATION_JSON).not.toMatch(/note|score|name|mail|user/i);
  });

  it('a length within the grid tolerance of topic SSOT 2.2 is the same case; one off the grid is refused', () => {
    const nextUp = STATION_JSON.replace('[0.03,', '[0.030000000000000002,');
    expect(nextUp).not.toBe(STATION_JSON);
    expect(decodeCase(pack(nextUp))).toEqual({ ok: true, value: STATION });
    expect(refusalOf(pack(STATION_JSON.replace('[0.03,', '[0.0300001,')))).toBe('out-of-range');
  });
});

describe('M03 case envelope: what is refused', () => {
  const partlyValid = withParams(p => { p.lengthsSI = [0.04, 0.05, 0.06, 0.08]; p.groundIndex = 5; });
  const classes: Record<string, readonly (readonly [string, string, CaseRefusal])[]> = {
    'bad base64url': [
      ['empty', '', 'not-base64url'],
      ['a character outside the alphabet', pack(STATION_JSON) + '$', 'not-base64url'],
      ['standard base64 characters', pack(STATION_JSON).replace(/_/g, '/').replace(/-/g, '+') + '+', 'not-base64url'],
      ['padding', pack('{}') + '==', 'not-base64url'],
      ['an impossible length', 'eyJ9A', 'not-base64url'],
      ['stray bits in the last character', 'QUJ', 'not-base64url'],
      ['a space', ' ' + pack(STATION_JSON), 'not-base64url'],
    ],
    'bad UTF-8': [
      ['bytes that are not UTF-8', Buffer.from([0xff, 0xfe, 0x7b, 0x7d]).toString('base64url'), 'not-utf8'],
      ['a cut-off character', Buffer.from([0x7b, 0x22, 0xe2, 0x82]).toString('base64url'), 'not-utf8'],
    ],
    'bad JSON': [
      ['cut-off JSON', pack(STATION_JSON.slice(0, -1)), 'not-json'],
      ['plain words', pack('the beam engine'), 'not-json'],
      ['a byte-order mark', pack('\uFEFF' + STATION_JSON), 'not-json'],
      ['a trailing comma', pack(STATION_JSON.replace('"M03"}', '"M03",}')), 'not-json'],
    ],
    'not the one spelling': [
      ['spaces', pack(JSON.stringify(JSON.parse(STATION_JSON), null, 1)), 'not-canonical'],
      ['keys in another order', pack(STATION_JSON.replace('{"conventionId":"planar-ccw-x-right-y-up",', '{').replace('"topicId":"M03"}', '"topicId":"M03","conventionId":"planar-ccw-x-right-y-up"}')), 'not-canonical'],
      ['a repeated key', pack(STATION_JSON.replace('"groundIndex":4,', '"groundIndex":2,"groundIndex":4,')), 'not-canonical'],
      ['a number in another spelling', pack(STATION_JSON.replace('"couplerU":0.5', '"couplerU":5e-1')), 'not-canonical'],
      ['minus zero', pack(STATION_JSON.replace('"couplerV":0', '"couplerV":-0')), 'not-canonical'],
    ],
    'unknown field': [
      ['at the top', withTop(o => { o.note = 'hello'; }), 'wrong-shape'],
      ['a cursor among the parameters', withParams(p => { p.cursor = 1; }), 'wrong-shape'],
      ['in the solver configuration', withTop(o => { o.solverConfig.maxSteps = 10; }), 'wrong-shape'],
    ],
    'missing field': [
      ...['topicId', 'modelId', 'modelVersion', 'schemaVersion', 'conventionId', 'parametersSI', 'solverConfig'].map(k => [`no ${k}`, withTop(o => { delete o[k]; }), 'wrong-shape'] as const),
      ...['lengthsSI', 'groundIndex', 'inputIndex', 'branch', 'couplerU', 'couplerV'].map(k => [`no ${k}`, withParams(p => { delete p[k]; }), 'wrong-shape'] as const),
      ['no solver step', withTop(o => { o.solverConfig = {}; }), 'wrong-shape'],
    ],
    'wrong kind of value': [
      ['not an object', pack('[]'), 'wrong-shape'],
      ['null', pack('null'), 'wrong-shape'],
      ['a bare text', pack('"M03"'), 'wrong-shape'],
      ['a number as text', withParams(p => { p.groundIndex = '4'; }), 'wrong-shape'],
      ['a length as text', withParams(p => { p.lengthsSI = [0.03, 0.06, '0.07', 0.08]; }), 'wrong-shape'],
      ['three lengths', withParams(p => { p.lengthsSI = [0.03, 0.06, 0.07]; }), 'wrong-shape'],
      ['five lengths', withParams(p => { p.lengthsSI = [0.03, 0.06, 0.07, 0.08, 0.08]; }), 'wrong-shape'],
      ['lengths not a list', withParams(p => { p.lengthsSI = { 0: 0.03, 1: 0.06, 2: 0.07, 3: 0.08 }; }), 'wrong-shape'],
      ['a missing value', withParams(p => { p.branch = null; }), 'wrong-shape'],
      ['the version as text', withTop(o => { o.schemaVersion = '1'; }), 'wrong-shape'],
      ['the topic as a number', withTop(o => { o.topicId = 3; }), 'wrong-shape'],
      ['parameters as a list', withTop(o => { (o as Json).parametersSI = []; }), 'wrong-shape'],
    ],
    'another topic, model or convention': [
      ['another topic', withTop(o => { o.topicId = 'M04'; }), 'wrong-identity'],
      ['another model', withTop(o => { o.modelId = 'M03-other'; }), 'wrong-identity'],
      ['another convention', withTop(o => { o.conventionId = 'planar-cw'; }), 'wrong-identity'],
    ],
    'wrong version': [
      ['a later schema', withTop(o => { o.schemaVersion = 2; }), 'unsupported-version'],
      ['an earlier schema', withTop(o => { o.schemaVersion = 0; }), 'unsupported-version'],
      ['another model version', withTop(o => { o.modelVersion = '1.0.0'; }), 'unsupported-version'],
    ],
    'out-of-range value': [
      ['a length under 10 mm', withParams(p => { p.lengthsSI = [0.009, 0.06, 0.07, 0.08]; }), 'out-of-range'],
      ['a length over 300 mm', withParams(p => { p.lengthsSI = [0.03, 0.06, 0.07, 0.301]; }), 'out-of-range'],
      ['a length off the millimetre grid', withParams(p => { p.lengthsSI = [0.0305, 0.06, 0.07, 0.08]; }), 'out-of-range'],
      ['a negative length', withParams(p => { p.lengthsSI = [-0.03, 0.06, 0.07, 0.08]; }), 'out-of-range'],
      ['fixed link 0', withParams(p => { p.groundIndex = 0; }), 'out-of-range'],
      ['fixed link 5', withParams(p => { p.groundIndex = 5; }), 'out-of-range'],
      ['fixed link 1.5', withParams(p => { p.groundIndex = 1.5; }), 'out-of-range'],
      ['an input that does not touch the fixed link', withParams(p => { p.inputIndex = 2; }), 'out-of-range'],
      ['the fixed link as its own input', withParams(p => { p.inputIndex = 4; }), 'out-of-range'],
      ['branch 0', withParams(p => { p.branch = 0; }), 'out-of-range'],
      ['branch 2', withParams(p => { p.branch = 2; }), 'out-of-range'],
      ['coupler u beyond 2', withParams(p => { p.couplerU = 2.05; }), 'out-of-range'],
      ['coupler u off its grid', withParams(p => { p.couplerU = 0.52; }), 'out-of-range'],
      ['coupler v beyond 1', withParams(p => { p.couplerV = 1.05; }), 'out-of-range'],
      ['another solver step', withTop(o => { o.solverConfig.sampleStepRad = 0.01; }), 'out-of-range'],
      ['partly valid: a real length set with a fixed link that does not exist', partlyValid, 'out-of-range'],
    ],
    'a valid model input that is not a case of this Experiment': [
      ['lengths the Experiment does not have', withParams(p => { p.lengthsSI = [0.055, 0.025, 0.06, 0.04]; p.groundIndex = 1; p.inputIndex = 2; }), 'not-an-experiment-case'],
      ['its lengths in another order', withParams(p => { p.lengthsSI = [0.06, 0.03, 0.07, 0.08]; p.inputIndex = 3; }), 'not-an-experiment-case'],
      ['the other assembly', withParams(p => { p.branch = -1; }), 'not-an-experiment-case'],
      ['the other input link', withParams(p => { p.inputIndex = 3; }), 'not-an-experiment-case'],
      ['another coupler point', withParams(p => { p.couplerU = 0.55; }), 'not-an-experiment-case'],
      ['a coupler point off the line', withParams(p => { p.couplerV = 0.5; }), 'not-an-experiment-case'],
    ],
    'over the size cap': [
      ['one character over', 'A'.repeat(CASE_CAP + 1), 'too-long'],
      ['a valid snapshot with a long extra field', withTop(o => { o.note = 'x'.repeat(2000); }), 'too-long'],
      ['a valid snapshot followed by filler', pack(STATION_JSON) + 'A'.repeat(CASE_CAP), 'too-long'],
    ],
    'a plain id': [
      ['the earlier plain id', 'beam-engine', 'not-base64url'],
      ['a word', 'frame', 'not-base64url'],
      ['a four-letter word, which is well-formed base64url', 'beam', 'not-utf8'],
      ['a problem id from another topic, whose bytes happen to be readable text', 'K01-P001', 'not-json'],
      ['a length set id', 'grashof', 'not-base64url'],
      ['a number', '4', 'not-base64url'],
    ],
  };

  for (const [name, cases] of Object.entries(classes)) {
    it(`${name}: refused whole, and the plain case opens`, () => {
      expect(cases.length).toBeGreaterThan(0);
      for (const [what, payload, refusal] of cases) {
        expect([what, refusalOf(payload)]).toEqual([what, refusal]);
        expect([what, openingFor(payload)]).toEqual([what, { start: startCase, unknown: true, refusal }]);
        expect(caseFor(payload)).toEqual(startCase);
      }
    });
  }

  it('the examples are refused for the reason named, not by an accident of packing', () => {
    // Each variant differs from the accepted payload, and the accepted payload is accepted by the same route.
    expect(refusalOf(pack(STATION_JSON))).toBe('accepted');
    expect(refusalOf(packed(good()))).toBe('accepted');
    expect(refusalOf(withParams(() => {}))).toBe('accepted');
    expect(refusalOf('QUI')).toBe('not-json'); // the well-formed neighbour of the stray-bits example
    // A long payload exactly at the cap is read and refused for what it is, not for its length.
    expect('A'.repeat(CASE_CAP)).toHaveLength(2048);
    expect(refusalOf('A'.repeat(CASE_CAP))).not.toBe('too-long');
    expect(refusalOf('A'.repeat(CASE_CAP))).not.toBe('accepted');
    // The partly valid payload carries the other length set; the plain case that opens is not that set.
    expect(startCase).toEqual({ setId: 'grashof', ground: 2 });
  });

  it('no address value at all is not a refusal', () => {
    expect(openingFor(null)).toEqual({ start: startCase, unknown: false });
  });
});

describe('M03 case envelope and problem ids, which the shared problem board carries in a parameter of its own', () => {
  // The board writes and reads `problem=<problem id>` (src/shared/learning/Board.tsx); `case` carries only the share-case envelope of master U1.
  // Links made before 22 December 2026 could carry a problem id in `case`. Such a value is refused here, and no envelope can be read as a problem id.
  const problemIds = [...worked, ...practice, ...questions].map(p => p.id);
  it('a problem id is refused here', () => {
    expect(problemIds.length).toBeGreaterThan(0);
    for (const id of [...problemIds, 'K01-P001', 'M04-P003']) {
      expect(id).toMatch(/^[A-Z]\d{2}-P\d{3}$/);
      expect(decodeCase(id).ok).toBe(false);
      expect(openingFor(id).start).toEqual(startCase);
    }
  });
  it('an envelope is never a problem id', () => {
    for (const c of all) {
      const payload = encodeCase(c);
      expect(payload.startsWith('eyJ')).toBe(true); // base64url of a JSON object always starts this way
      expect(payload).not.toMatch(/^[A-Z]\d{2}-/);
      expect(payload.length).toBeGreaterThan(100);
      expect(problemIds.find(id => id === payload)).toBeUndefined(); // the board's own lookup
    }
  });
});
