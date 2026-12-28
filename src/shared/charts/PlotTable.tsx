// The exact values beside a plot (master SSOT U5 and U6). The caller formats every cell; this only lays them out.
//
//   <PlotTable caption="Displacement at equal steps of time" columns={['t (s)', 'x (mm)']} rows={[['0.000', '20.0'], ['0.050', '10.8']]} />
//
// The caption is printed above the table. A long table scrolls inside its own box, which the keyboard can reach. The first cell of a row heads the row.
import './charts.css';

export interface PlotTableProps {
  readonly caption: string;
  readonly columns: readonly string[];
  readonly rows: readonly (readonly string[])[];
  readonly testId?: string;
}

export function PlotTable({ caption, columns, rows, testId }: PlotTableProps) {
  return <div className="plot-table-box" role="region" aria-label={caption} tabIndex={0} data-testid={testId}>
    <table className="plot-table">
      <caption>{caption}</caption>
      <thead><tr>{columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
      <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, k) => (k === 0 ? <th key={k} scope="row">{cell}</th> : <td key={k}>{cell}</td>))}</tr>)}</tbody>
    </table>
  </div>;
}
