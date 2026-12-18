// M09 Chapter summary: the one table every tab reads. Pure data and sentences, no React, no model, no three.js.
// CS4 (chapter SSOT 5A): the summary states no fact of its own. Every sentence here restates, in the same words or fewer, what the
// chapter SSOT register (section 6) or the topic's own station already says; tests/summary.test.ts checks each rule against the
// station or model it names. All wording is DRAFT, faculty review pending (OI-04, OI-18).
export type TopicKey = 'M01' | 'M02' | 'M03' | 'M04' | 'M05' | 'M06' | 'M07' | 'M08';
export type WrittenTab = 'concepts' | 'solve' | 'assessment' | 'summary';

export interface SummaryRow {
  readonly id: TopicKey;
  /** Same as the catalogue title (tests compare with TOPICS.md). */
  readonly title: string;
  /** Chapter SSOT section 6, "Objective" line, `[Source]`. */
  readonly objective: string;
  /** Chapter SSOT section 6, "Take-away" line, `[New]` (draft). */
  readonly takeAway: string;
  /** Station number on the plant map (chapter SSOT PV8) and its name. */
  readonly station: number;
  readonly stationName: string;
  /** The topic's 2D Experiment, by its own title. */
  readonly experiment: string;
  /** The station's own "arrive" line: the one thing to look for. Equal to the station's export (tests). */
  readonly lookFor: string;
  /** The rule or equation the station's "Show the ..." opens, in words; from the station's own equation text (tests). */
  readonly rule: string;
  /** What the finished station shows, in one sentence; from the station's "What did you learn" line (tests). */
  readonly shows: string;
  /** The machine in the station, with its article, for the end check: "At the machine shop you watch a shaping machine." */
  readonly machine: string;
  /** Whether the 2D Experiment and the station read and write the same session (same case in both). Tests read each Try*.tsx. */
  readonly sharesCase: boolean;
  /** Which of the four written tabs the topic itself has (tests read each Lab.tsx). The Experiment and Plant visit exist for all eight. */
  readonly written: readonly WrittenTab[];
}

export const rows: readonly SummaryRow[] = [
  {
    id: 'M01', title: 'Links, joints and constrained motion', station: 1, stationName: 'Assembly line', experiment: 'Try a joint',
    objective: 'Recognise a link, a joint and the motion a connection permits, from familiar objects before formal terms.',
    takeAway: 'A joint is defined by the motion it allows.',
    lookFor: 'Turn the crank and watch the joint.',
    rule: 'restraints = 6 − freedoms: a pin joint leaves only turning, a slider leaves only sliding.',
    shows: 'Each joint of the engine allows exactly one motion: it only turns or only slides.',
    sharesCase: false,
    machine: 'an engine cutaway with three joints', written: ['concepts', 'solve', 'assessment', 'summary'],
  },
  {
    id: 'M02', title: 'Mobility and mechanisms', station: 2, stationName: 'Fixture bay', experiment: 'How many hands',
    objective: 'Count links and joints correctly, determine nominal planar mobility and explain what the number means.',
    takeAway: 'Mobility is the number of independent inputs needed.',
    lookFor: 'How many hands does it take to hold every bar still?',
    rule: 'F = 3 × (n − 1) − 2 × j₁, a nominal count for ordinary independent planar constraints.',
    shows: 'The number of hands needed to hold every bar still is the mobility of the frame.',
    sharesCase: true,
    machine: 'pin-jointed frames on a fixture table', written: [],
  },
  {
    id: 'M03', title: 'Four-bar chain and inversions', station: 3, stationName: 'Locomotive shed and beam engine house', experiment: 'Turn the crank',
    objective: 'Explain how four links transmit motion and how link lengths and the fixed link influence behaviour.',
    takeAway: 'Link lengths decide which links can turn fully.',
    lookFor: 'Turn the crank and watch the beam.',
    rule: 'The crank can turn fully only while shortest + longest is less than the other two links added.',
    shows: 'Whether the crank turns all the way round is decided by the link lengths.',
    sharesCase: false,
    machine: 'a beam engine', written: [],
  },
  {
    id: 'M04', title: 'Single-slider crank inversions', station: 4, stationName: 'Engine and pump house', experiment: 'Turn the crank',
    objective: 'Understand conversion between rotation and reciprocation and how grounding different links changes the mechanism.',
    takeAway: 'Same chain, different fixed link, different machine.',
    lookFor: 'Turn the crank and watch the piston.',
    rule: 'stroke = 2 × crank length, for the in-line slider-crank.',
    shows: 'In the in-line engine the piston always travels twice the crank length between its two ends.',
    sharesCase: true,
    machine: 'a single-cylinder engine', written: [],
  },
  {
    id: 'M05', title: 'Quick-return mechanisms', station: 5, stationName: 'Machine shop', experiment: 'Try the shaper',
    objective: 'Explain why a reciprocating tool can return faster than it cuts and calculate the cutting-to-return time ratio.',
    takeAway: 'Equal distance, unequal time; turning direction matters.',
    lookFor: 'Press Play and watch the ram: it moves forward slowly to cut and comes back faster.',
    rule: 'time ratio = cutting time ÷ return time = cutting crank angle ÷ return crank angle, at constant crank speed.',
    shows: 'The ram travels the same distance each way, but cutting takes longer than the return.',
    sharesCase: true,
    machine: 'a shaping machine', written: [],
  },
  {
    id: 'M06', title: 'Double-slider inversions', station: 6, stationName: 'Drive line and drawing office', experiment: 'Trace the path',
    objective: 'Recognise how two sliding pairs can produce elliptical paths, reciprocation and rotary transmission.',
    takeAway: 'Two sliding pairs can trace, reciprocate or transmit rotation.',
    lookFor: 'Turn the input shaft and watch the output shaft.',
    rule: 'The centre of the middle disc moves on a circle of diameter e, the offset of the shafts, twice per turn.',
    shows: 'The output shaft turns exactly with the input shaft while the middle disc slides along its two slots.',
    sharesCase: false,
    machine: 'an Oldham drive line', written: [],
  },
  {
    id: 'M07', title: 'Special linkages', station: 7, stationName: 'Vehicle bay and fixture shop', experiment: 'Try the toggle clamp',
    objective: 'Appreciate how link geometry can produce a desired path or mechanical behaviour.',
    takeAway: 'Geometry shapes the path and the motion transfer.',
    lookFor: 'Lower the handle and watch the jaw.',
    rule: 'arm turn per handle turn = a sin β ÷ (r sin ζ); it is zero when the links line up.',
    shows: 'The nearer the links come to a straight line, the less the jaw moves for the same turn of the handle.',
    sharesCase: true,
    machine: 'a toggle clamp', written: [],
  },
  {
    id: 'M08', title: 'Mechanism synthesis', station: 8, stationName: 'Design office', experiment: 'Find the pivot',
    objective: 'Choose or construct a simple mechanism that meets a stated motion requirement.',
    takeAway: 'Synthesis starts from the motion you need.',
    lookFor: 'Move the peg, then swing the wiper.',
    rule: 'The pivot is where the centre line of A1 and A2 crosses the centre line of B1 and B2.',
    shows: 'Two set positions of a rigid blade allow exactly one pivot.',
    sharesCase: true,
    machine: 'a wiper blade on a design board', written: [],
  },
];
export const rowById = (id: string): SummaryRow | undefined => rows.find(r => r.id === id);
export const topicHref = (id: TopicKey, section: 'intro' | 'concepts' | 'experiment' | 'solve' | 'assessment' | 'summary' = 'intro') => '/lab/' + id + '/' + section;
export const stationHref = (id: TopicKey) => '/lab/' + id + '/experiment?sub=plant';

export const writtenText = 'Not written yet in this topic. This summary fills in when the topic writes it.';
export const has = (row: SummaryRow, tab: WrittenTab) => row.written.includes(tab);

/** The end check (CS5: free retry, no score, no timer, no record). Items are shown in this order, options in chapter order. */
export const checkOrder: readonly TopicKey[] = ['M05', 'M02', 'M07', 'M01', 'M08', 'M04', 'M03', 'M06'];
export const checkPrompt = (row: SummaryRow) => `At the ${row.stationName.toLowerCase()} you watch ${row.machine}. ${row.lookFor}`;
export const checkRight = (row: SummaryRow) => `Yes. ${row.shows} The rule: ${row.rule}`;
export const checkWrong = 'Not that one. Look again at the machine and the line about what to watch, then choose again. You can try as often as you like.';
