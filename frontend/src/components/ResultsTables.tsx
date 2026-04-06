import type { ChainLadderResponse, TrianglePayload } from '../types/models';

interface Props {
  inputPayload: TrianglePayload | null;
  results: ChainLadderResponse | null;
}

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows.map((row) => row.map((col) => `"${String(col ?? '').replaceAll('"', '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
}

export function ResultsTables({ inputPayload, results }: Props) {
  if (!results || !inputPayload) return <p>Run reserving to view result tables.</p>;

  const inputRows = [
    ['Origin / Dev', ...inputPayload.development_labels],
    ...inputPayload.origin_labels.map((origin, i) => [origin, ...inputPayload.values[i].map((v) => (v == null ? '' : String(v)))]),
  ];

  const reserveRows = [
    ['Origin', 'Latest Age', 'Latest', 'CDF', 'Ultimate', 'Reserve'],
    ...results.by_origin.map((r) => [r.origin, r.latest_age, String(r.latest_value), String(r.cdf_to_ultimate), String(r.ultimate), String(r.reserve)]),
  ];

  return (
    <div className="tables-section">
      <button onClick={() => downloadCsv('reserving_by_origin.csv', reserveRows)}>Download By-Origin CSV</button>

      <h3>Input Triangle</h3>
      <pre>{JSON.stringify(inputRows, null, 2)}</pre>

      <h3>Link Ratio Table</h3>
      <pre>{JSON.stringify(results.link_ratio_table, null, 2)}</pre>

      <h3>Selected Factors</h3>
      <pre>{JSON.stringify(results.selected_factors, null, 2)}</pre>

      <h3>CDF Table</h3>
      <pre>{JSON.stringify(results.cdf_table, null, 2)}</pre>

      <h3>Latest / Ultimate / Reserve by Origin</h3>
      <pre>{JSON.stringify(results.by_origin, null, 2)}</pre>

      <h3>Total Summary</h3>
      <pre>{JSON.stringify(results.totals, null, 2)}</pre>
    </div>
  );
}
