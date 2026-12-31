// A slider and a typed value for one number. The text is kept as the learner typed it, so a wrong entry stays visible with its message.
import { useId } from 'react';

export interface NumberControlProps {
  readonly label: string;
  readonly text: string;
  readonly onText: (text: string) => void;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly unit?: string;
  /** What is wrong with the typed value, in plain words. */
  readonly error?: string | undefined;
  readonly testId?: string;
}
export function NumberControl({ label, text, onText, min, max, step, unit, error, testId }: NumberControlProps) {
  const id = useId(), value = Number(text.trim().replace(/\u2212/g, '-').replace(',', '.')), at = text.trim() !== '' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;
  return <div className="gear-number" data-testid={testId}>
    <label htmlFor={id}>{label}{unit ? <span className="gear-unit"> ({unit})</span> : null}</label>
    <input type="range" min={min} max={max} step={step} value={at} aria-label={label + ' slider'} onChange={(e) => onText(e.target.value)} />
    <input id={id} type="text" inputMode="text" autoComplete="off" spellCheck={false} value={text} aria-invalid={error ? true : undefined} aria-describedby={error ? id + '-e' : undefined} onChange={(e) => onText(e.target.value)} />
    {error ? <p id={id + '-e'} className="gear-error">{error}</p> : null}
  </div>;
}
