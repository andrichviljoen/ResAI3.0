import { useEffect, useState } from 'react';

import { ConfigPanel } from './components/ConfigPanel';
import { ReservingPlots } from './components/ReservingPlots';
import { ResultsTables } from './components/ResultsTables';
import { SummaryCards } from './components/SummaryCards';
import { TriangleGrid } from './components/TriangleGrid';
import { ValidationBanner } from './components/ValidationBanner';
import { api } from './services/api';
import type { ChainLadderResponse, DevelopmentGrain, GridCell, TrianglePayload, TriangleType } from './types/models';
import { gridToTrianglePayload, trianglePayloadToGrid } from './utils/triangleTransform';

import './styles.css';

export default function App() {
  const [triangleType, setTriangleType] = useState<TriangleType>('Paid');
  const [developmentGrain, setDevelopmentGrain] = useState<DevelopmentGrain>('Annual');
  const [currencyLabel, setCurrencyLabel] = useState('USD');
  const [numberFormat, setNumberFormat] = useState('en-US');

  const [gridData, setGridData] = useState<GridCell[][]>([['Origin / Dev', '12', '24', '36', '48']]);
  const [activeTab, setActiveTab] = useState<'input' | 'tables' | 'plots'>('input');
  const [errors, setErrors] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [results, setResults] = useState<ChainLadderResponse | null>(null);
  const [lastPayload, setLastPayload] = useState<TrianglePayload | null>(null);

  const loadExample = async () => {
    const example = await api.exampleTriangle();
    setTriangleType(example.payload.triangle_type);
    setDevelopmentGrain(example.payload.development_grain);
    setCurrencyLabel(example.payload.currency_label ?? '');
    setNumberFormat(example.payload.number_format ?? '');
    setGridData(trianglePayloadToGrid(example.payload));
    setErrors([]);
    setWarnings([]);
  };

  useEffect(() => {
    void loadExample();
  }, []);

  const clearTriangle = () => {
    setGridData([
      ['Origin / Dev', '12', '24', '36', '48'],
      ['2023', null, null, null, null],
      ['2024', null, null, null, null],
    ]);
    setResults(null);
    setErrors([]);
    setWarnings([]);
  };

  const runReserving = async () => {
    try {
      const payload = gridToTrianglePayload(gridData, triangleType, developmentGrain, currencyLabel, numberFormat);
      setLastPayload(payload);

      const validation = await api.validateTriangle(payload);
      setErrors(validation.errors);
      setWarnings(validation.warnings);
      if (!validation.valid) {
        setResults(null);
        return;
      }

      const response = await api.runChainLadder(payload);
      setResults(response);
      setWarnings(response.validation.warnings);
      setErrors(response.validation.errors);
      setActiveTab('tables');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to run reserving.';
      setErrors([message]);
      setResults(null);
    }
  };

  return (
    <div className="app-shell">
      <header>
        <h1>Actuarial Reserving Tool</h1>
        <p>Spreadsheet-first chain ladder reserving for cumulative triangles.</p>
      </header>

      <ConfigPanel
        triangleType={triangleType}
        developmentGrain={developmentGrain}
        currencyLabel={currencyLabel}
        numberFormat={numberFormat}
        onTriangleTypeChange={setTriangleType}
        onDevelopmentGrainChange={setDevelopmentGrain}
        onCurrencyLabelChange={setCurrencyLabel}
        onNumberFormatChange={setNumberFormat}
      />

      <ValidationBanner errors={errors} warnings={warnings} />

      <section>
        <TriangleGrid data={gridData} onDataChange={setGridData} />
        <div className="actions">
          <button onClick={() => void loadExample()}>Load Example Triangle</button>
          <button onClick={clearTriangle}>Clear Triangle</button>
          <button className="primary" onClick={() => void runReserving()}>
            Run Reserving
          </button>
        </div>
      </section>

      {results && <SummaryCards latest={results.totals.latest} ultimate={results.totals.ultimate} reserve={results.totals.reserve} />}

      <div className="tabs">
        <button className={activeTab === 'input' ? 'active' : ''} onClick={() => setActiveTab('input')}>
          Input
        </button>
        <button className={activeTab === 'tables' ? 'active' : ''} onClick={() => setActiveTab('tables')}>
          Results Tables
        </button>
        <button className={activeTab === 'plots' ? 'active' : ''} onClick={() => setActiveTab('plots')}>
          Plots
        </button>
      </div>

      {activeTab === 'input' && <p>Edit or paste your triangle in the grid above, then run reserving.</p>}
      {activeTab === 'tables' && <ResultsTables inputPayload={lastPayload} results={results} />}
      {activeTab === 'plots' && <ReservingPlots inputPayload={lastPayload} results={results} />}
    </div>
  );
}
