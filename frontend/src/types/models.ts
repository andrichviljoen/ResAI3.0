export type TriangleType = 'Paid' | 'Incurred';
export type DevelopmentGrain = 'Annual' | 'Quarterly' | 'Monthly';

export interface TrianglePayload {
  triangle_type: TriangleType;
  development_grain: DevelopmentGrain;
  data_format: 'Cumulative';
  currency_label?: string;
  number_format?: string;
  allow_decreasing?: boolean;
  origin_labels: string[];
  development_labels: string[];
  values: Array<Array<number | null>>;
}

export interface ValidationResponse {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface OriginResult {
  origin: string;
  latest_age: string;
  latest_value: number;
  cdf_to_ultimate: number;
  ultimate: number;
  reserve: number;
}

export interface ChainLadderResponse {
  validation: ValidationResponse;
  link_ratio_table: Record<string, Array<number | null>>;
  selected_factors: Record<string, number>;
  cdf_table: Record<string, number>;
  by_origin: OriginResult[];
  totals: Record<string, number>;
}

export interface ExampleTriangleResponse {
  payload: TrianglePayload;
}

export type GridCell = string | number | null;
