import type { ChainLadderResponse, ExampleTriangleResponse, TrianglePayload, ValidationResponse } from '../types/models';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';

async function postJson<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    throw new Error(`API request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
}

export const api = {
  health: () => postJson<{ status: string }>('/health'),
  exampleTriangle: () => postJson<ExampleTriangleResponse>('/example-triangle', {}),
  validateTriangle: (payload: TrianglePayload) => postJson<ValidationResponse>('/validate-triangle', payload),
  runChainLadder: (payload: TrianglePayload) => postJson<ChainLadderResponse>('/run-chainladder', payload),
};
