import type { BrowserContext, Page } from 'playwright';

export type RunSession = {
  context: BrowserContext;
  page: Page;
};

const sessions = new Map<string, RunSession>();

export function setSession(runId: string, s: RunSession) {
  sessions.set(runId, s);
}

export function getSession(runId: string) {
  return sessions.get(runId) ?? null;
}

export async function closeSession(runId: string) {
  const s = sessions.get(runId);
  if (!s) return;
  sessions.delete(runId);
  await s.page.close().catch(() => {});
  await s.context.close().catch(() => {});
}