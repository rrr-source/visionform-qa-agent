import type { RunStartBody, RunStartResponse, RunStepResponse } from '../../../../shared/contract/run.types';

export async function startRun(body: RunStartBody): Promise<RunStartResponse> {
  const res = await fetch('/api/run/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!res.ok) throw new Error(`startRun failed: ${res.status}`);
  return res.json();
}

export async function stepRun(runId: string): Promise<RunStepResponse> {
  const res = await fetch(`/api/run/${runId}/step`, { method: 'POST' });
  if (!res.ok) throw new Error(`stepRun failed: ${res.status}`);
  return res.json() as Promise<RunStepResponse>;
}

export async function stopRun(runId: string): Promise<void> {
  const res = await fetch(`/api/run/${runId}/stop`, { method: 'POST' });
  if (!res.ok) throw new Error(`stopRun failed: ${res.status}`);
}