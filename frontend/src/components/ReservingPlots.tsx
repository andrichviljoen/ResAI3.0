import Plot from 'react-plotly.js';

import type { ChainLadderResponse, TrianglePayload } from '../types/models';

interface Props {
  inputPayload: TrianglePayload | null;
  results: ChainLadderResponse | null;
}

export function ReservingPlots({ inputPayload, results }: Props) {
  if (!results || !inputPayload) return <p>Run reserving to view plots.</p>;

  const z = inputPayload.values.map((row) => row.map((value) => value ?? null));
  const origins = inputPayload.origin_labels;
  const devs = inputPayload.development_labels;

  const selectedX = Object.keys(results.selected_factors);
  const selectedY = Object.values(results.selected_factors);

  const latest = results.by_origin.map((r) => r.latest_value);
  const ultimate = results.by_origin.map((r) => r.ultimate);
  const reserve = results.by_origin.map((r) => r.reserve);

  const maturity = inputPayload.values.map((row) => row.filter((v) => v !== null).length / inputPayload.development_labels.length);

  return (
    <div className="plots-grid">
      <Plot data={[{ type: 'heatmap', z, x: devs, y: origins, colorscale: 'Blues' }]} layout={{ title: 'Triangle Heatmap' }} />

      <Plot
        data={[{ type: 'bar', x: selectedX, y: selectedY }]}
        layout={{ title: 'Selected Development Factors', xaxis: { title: 'Age-to-Age' } }}
      />

      <Plot
        data={[
          { type: 'bar', x: origins, y: latest, name: 'Latest' },
          { type: 'bar', x: origins, y: ultimate, name: 'Ultimate' },
        ]}
        layout={{ barmode: 'group', title: 'Latest vs Ultimate by Origin' }}
      />

      <Plot data={[{ type: 'bar', x: origins, y: reserve, name: 'Reserve' }]} layout={{ title: 'Reserve by Origin' }} />

      <Plot
        data={[{ type: 'bar', x: origins, y: maturity, name: 'Maturity %' }]}
        layout={{ title: 'Triangle Maturity by Origin', yaxis: { tickformat: '.0%' } }}
      />
    </div>
  );
}
