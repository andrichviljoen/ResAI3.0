import type { DevelopmentGrain, TriangleType } from '../types/models';

interface Props {
  triangleType: TriangleType;
  developmentGrain: DevelopmentGrain;
  currencyLabel: string;
  numberFormat: string;
  onTriangleTypeChange: (value: TriangleType) => void;
  onDevelopmentGrainChange: (value: DevelopmentGrain) => void;
  onCurrencyLabelChange: (value: string) => void;
  onNumberFormatChange: (value: string) => void;
}

export function ConfigPanel(props: Props) {
  return (
    <div className="config-panel">
      <label>
        Triangle Type
        <select value={props.triangleType} onChange={(e) => props.onTriangleTypeChange(e.target.value as TriangleType)}>
          <option value="Paid">Paid</option>
          <option value="Incurred">Incurred</option>
        </select>
      </label>

      <label>
        Development Grain
        <select
          value={props.developmentGrain}
          onChange={(e) => props.onDevelopmentGrainChange(e.target.value as DevelopmentGrain)}
        >
          <option value="Annual">Annual</option>
          <option value="Quarterly">Quarterly</option>
          <option value="Monthly">Monthly</option>
        </select>
      </label>

      <label>
        Data Format
        <input value="Cumulative" disabled />
      </label>

      <label>
        Currency Label
        <input value={props.currencyLabel} onChange={(e) => props.onCurrencyLabelChange(e.target.value)} placeholder="USD" />
      </label>

      <label>
        Number Format
        <input value={props.numberFormat} onChange={(e) => props.onNumberFormatChange(e.target.value)} placeholder="en-US" />
      </label>
    </div>
  );
}
