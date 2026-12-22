// Data shapes of the written sections of a Gears topic. Each topic fills them in its lesson.ts and content.ts; Reading.tsx and Problems.tsx lay them out.
import { parseNumber, tolerance } from '../learning/grade';
import type { Marks, NumberField } from '../learning/grade';
import type { Problem } from '../learning/types';

export interface QuickCheckData {
  readonly task: string;
  readonly options: readonly string[];
  readonly answer: number;
  /** One reply per option. The reply to a wrong option names the slip behind it. */
  readonly replies: readonly string[];
}
export interface ConceptData {
  readonly id: string;
  readonly title: string;
  /** The idea in one sentence. */
  readonly gist: string;
  /** A key of the topic's figures. */
  readonly figure?: string;
  readonly check?: QuickCheckData;
  readonly body: readonly string[];
  readonly equations?: readonly string[];
  readonly example?: string;
}
export interface LessonData {
  readonly topicId: string;
  readonly overview: {
    readonly question: string;
    readonly paragraphs: readonly string[];
    readonly guess: string;
    readonly guessNote: string;
    readonly figure: string;
    readonly figureTitle: string;
    readonly prior: readonly { readonly to: string; readonly label: string; readonly text: string }[];
  };
  /** What the model leaves out, said on the Overview and Concepts pages. */
  readonly scope: string;
  readonly symbols: readonly (readonly [symbol: string, meaning: string, unit: string])[];
  readonly concepts: readonly ConceptData[];
  readonly recap: {
    readonly ideas: readonly string[];
    readonly formulas: readonly (readonly [quantity: string, formula: string, condition: string])[];
    readonly mistakes: readonly { readonly wrong: string; readonly right: string }[];
    readonly limits: string;
    readonly recall: readonly { readonly objective: string; readonly prompt: string; readonly answer: string }[];
  };
}

/** What to say about one answer field that is wrong. */
export type Advice =
  /** A choice: one reply per option, in the order of the options. The entry of the right option is never shown. */
  | readonly string[]
  /** A number: the values that known slips give, each with the sentence that names the slip, and a sentence for any other value. */
  | { readonly slips: readonly { readonly value: number; readonly says: string }[]; readonly otherwise: string };

export interface GearProblem extends Problem {
  /** A key of the topic's figures. */
  readonly figure?: string;
  /** By field id. Every field of a practice problem or a question needs an entry. */
  readonly advice?: Readonly<Record<string, Advice>>;
}

/** What to say after a check that is not all right: about the first field that needs work, and never the answer. */
export function adviceFor(p: GearProblem, values: readonly string[], res: Marks): string {
  if (res.anyEmpty) return 'Fill in every answer, then check.';
  const i = res.marks.findIndex((m) => m !== 'right'), field = p.fields[i];
  if (!field) return '';
  const head = 'Not yet. ' + field.label + (/[?.:]$/.test(field.label) ? ' ' : ': ');
  if (res.marks[i] === 'not-a-number') return head + 'type a number only, without its unit.';
  const advice = p.advice?.[field.id], value = values[i] ?? '';
  if (!advice) return head + p.slip;
  if ('slips' in advice) {
    const typed = parseNumber(value)!, hit = advice.slips.find((s) => Math.abs(typed - s.value) <= tolerance({ ...(field as NumberField), expected: s.value }) + 1e-12);
    return head + (hit?.says ?? advice.otherwise);
  }
  return head + (advice[Number(value)] ?? p.slip);
}
