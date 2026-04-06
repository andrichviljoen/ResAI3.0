import type { DevelopmentGrain, GridCell, TrianglePayload, TriangleType } from '../types/models';

export function trianglePayloadToGrid(payload: TrianglePayload): GridCell[][] {
  const header = ['Origin / Dev', ...payload.development_labels];
  const body = payload.origin_labels.map((origin, rowIdx) => [origin, ...payload.values[rowIdx]]);
  return [header, ...body];
}

function parseBodyCell(value: GridCell): number | null {
  if (value === null || value === '') return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function gridToTrianglePayload(
  grid: GridCell[][],
  triangleType: TriangleType,
  developmentGrain: DevelopmentGrain,
  currencyLabel?: string,
  numberFormat?: string,
): TrianglePayload {
  if (!grid.length || grid.length < 2 || grid[0].length < 2) {
    throw new Error('Triangle grid must include header row, origin labels, and at least one value column.');
  }

  const development_labels = grid[0].slice(1).map((cell) => String(cell ?? '').trim());
  const origin_labels = grid.slice(1).map((row) => String(row[0] ?? '').trim());

  if (development_labels.some((label) => !label)) {
    throw new Error('Development labels are required in the top row.');
  }
  if (origin_labels.some((label) => !label)) {
    throw new Error('Origin labels are required in the first column.');
  }

  const values = grid.slice(1).map((row) =>
    development_labels.map((_, idx) => {
      const cell = row[idx + 1] ?? null;
      const parsed = parseBodyCell(cell);
      if (cell !== null && cell !== '' && parsed === null) {
        throw new Error(`Invalid numeric value detected in body cell: ${String(cell)}`);
      }
      return parsed;
    }),
  );

  return {
    triangle_type: triangleType,
    development_grain: developmentGrain,
    data_format: 'Cumulative',
    currency_label: currencyLabel,
    number_format: numberFormat,
    origin_labels,
    development_labels,
    values,
  };
}
