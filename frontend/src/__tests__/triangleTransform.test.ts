import { describe, expect, it } from 'vitest';

import { gridToTrianglePayload } from '../utils/triangleTransform';

describe('gridToTrianglePayload', () => {
  it('transforms handsontable style grid to API payload', () => {
    const grid = [
      ['Origin / Dev', '12', '24', '36'],
      ['2020', 100, 150, 180],
      ['2021', 120, 170, null],
    ];

    const payload = gridToTrianglePayload(grid, 'Paid', 'Annual', 'USD', 'en-US');

    expect(payload.development_labels).toEqual(['12', '24', '36']);
    expect(payload.origin_labels).toEqual(['2020', '2021']);
    expect(payload.values).toEqual([
      [100, 150, 180],
      [120, 170, null],
    ]);
  });
});
