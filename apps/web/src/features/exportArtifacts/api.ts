export async function exportPlaywright(runId: string): Promise<Blob> {
  const res = await fetch(`/api/run/${runId}/export/playwright`, { method: 'POST' });
  if (!res.ok) throw new Error(`exportPlaywright failed: ${res.status}`);
  return res.blob();
}

export async function exportReport(runId: string): Promise<Blob> {
  const res = await fetch(`/api/run/${runId}/export/report`, { method: 'POST' });
  if (!res.ok) throw new Error(`exportReport failed: ${res.status}`);
  return res.blob();
}