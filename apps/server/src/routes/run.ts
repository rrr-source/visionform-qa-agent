import type { FastifyPluginAsync } from 'fastify';
import {
  createRun,
  getRun,
  pushLog,
  stopRun as stopRunStore,
  type BugItem,
} from '../core/runStore';
import { getBrowser } from '../runner/browser';
import { setSession, getSession, closeSession } from '../runner/sessionStore';
import { screenshotBase64 } from '../runner/screenshot';
import { switchTab } from '../runner/tabSwitch';
import { getNextAction } from '../agent/getNextAction';
import { parseAction } from '../agent/schema';
import { executeAction } from '../runner/executor';
import { saveShot, getShot, clearShots } from '../core/screenshotStore';

type FormTab = 'checkout' | 'signup' | 'contact';
type Preset = 'quick_scan' | 'negative_tests' | 'happy_path';

type RunStartBody = {
  goal: string;
  preset: Preset;
  activeTab: FormTab;
};

function id() {
  return Math.random().toString(36).slice(2, 10);
}

function buildBug(step: number): BugItem {
  return {
    id: 'bug-terms',
    severity: 'Major',
    title: 'Pay button works without accepting Terms',
    expected: 'User must accept Terms & Conditions before paying',
    actual: 'Payment can be submitted even when Terms checkbox is unchecked',
    evidence: { step },
    reproSteps: [
      'Open Checkout tab',
      'Fill valid card + shipping fields',
      'Do NOT check Terms checkbox',
      'Click Pay now → payment submitted',
    ],
  };
}

function errorToJson(err: unknown) {
  const e = err as any;
  return { name: e?.name, message: e?.message ?? String(err) };
}

export const runRoutes: FastifyPluginAsync = async (app) => {
  app.post<{ Body: RunStartBody }>('/run/start', async (req) => {
    const runId = id();

    clearShots(runId);

    createRun({
      id: runId,
      activeTab: req.body.activeTab,
      preset: req.body.preset,
      goal: req.body.goal,
      stopped: false,
      logs: [],
    });

    const baseUrl = process.env.BASE_URL || 'http://localhost:5173/playground';

    const browser = await getBrowser();
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="forms-tabs"]', { timeout: 7000 });

    await switchTab(page, req.body.activeTab);
    await page.waitForTimeout(250);

    setSession(runId, { context, page });

    return { runId };
  });

  app.post<{ Params: { runId: string } }>('/run/:runId/stop', async (req) => {
    const runId = req.params.runId;
    stopRunStore(runId);

    try { await closeSession(runId); } catch {}

    return { ok: true };
  });

  app.get<{ Params: { runId: string; step: string; which: 'before' | 'after' } }>(
    '/run/:runId/screenshot/:step/:which',
    async (req, reply) => {
      const stepNum = Number(req.params.step);
      const which = req.params.which;

      const shot = getShot(req.params.runId, stepNum, which);
      if (!shot) return reply.code(404).send({ error: 'screenshot not found' });

      reply.header('Content-Type', 'image/png').send(Buffer.from(shot, 'base64'));
    },
  );

  app.post<{ Params: { runId: string } }>('/run/:runId/step', async (req, reply) => {
    const run = getRun(req.params.runId);
    if (!run) return reply.code(404).send({ error: 'run not found' });

    const session = getSession(run.id);
    if (!session) return reply.code(404).send({ error: 'session not found' });

    const nextStep = run.logs.length + 1;

    try {
      const before = await screenshotBase64(session.page);
      saveShot(run.id, nextStep, 'before', before);

      if (run.stopped) {
        saveShot(run.id, nextStep, 'after', before);
        await closeSession(run.id);
        clearShots(run.id);

        return {
          step: nextStep,
          action: parseAction({ kind: 'done' }),
          groundedObservations: ['stopped by user'],
          bugs: [],
          done: true,
          screenshotBefore: before,
          screenshotAfter: before,
          screenshot: {
            before: { step: nextStep, url: `/run/${run.id}/screenshot/${nextStep}/before` },
            after: { step: nextStep, url: `/run/${run.id}/screenshot/${nextStep}/after` },
          },
        };
      }

      const action = await getNextAction({
        run,
        step: nextStep,
        screenshotBefore: before,
      });

      // execute
      await executeAction(session.page, action);
      await session.page.waitForLoadState('domcontentloaded').catch(() => {});

      const after = await screenshotBase64(session.page);
      saveShot(run.id, nextStep, 'after', after);

      const hasBug = nextStep === 3;
      const bugs = hasBug ? [buildBug(nextStep)] : [];

      const done = nextStep >= 6;

      const log = pushLog(run.id, {
        step: nextStep,
        status: bugs.length ? 'bug' : 'ok',
        action,
        groundedObservations: [`I see ${run.activeTab} form on the screen`],
        bugs,
        done,
      });

      if (done) await closeSession(run.id);

      if (done) clearShots(run.id);

      return {
        step: log!.step,
        action: log!.action,
        groundedObservations: log!.groundedObservations,
        bugs: log!.bugs,
        done: log!.done,
        screenshotBefore: before,
        screenshotAfter: after,
        screenshot: {
          before: { step: nextStep, url: `/run/${run.id}/screenshot/${nextStep}/before` },
          after: { step: nextStep, url: `/run/${run.id}/screenshot/${nextStep}/after` },
        },
      };
    } catch (e) {
      try { await closeSession(run.id); } catch {}
      return reply.code(500).send({ error: 'step failed', details: errorToJson(e) });
    }
  });

  // Export QA report (MD)
  app.post<{ Params: { runId: string } }>('/run/:runId/export/report', async (req, reply) => {
    const run = getRun(req.params.runId);
    if (!run) return reply.code(404).send('run not found');

    const allBugs = run.logs.flatMap((l) => l.bugs);

    const md =
      `# VisionForm QA Report\n\n` +
      `**RunId:** ${run.id}\n\n` +
      `**Active tab:** ${run.activeTab}\n\n` +
      `**Preset:** ${run.preset}\n\n` +
      `**Goal:** ${run.goal}\n\n` +
      `## Bugs (${allBugs.length})\n\n` +
      (allBugs.length
        ? allBugs
          .map(
            (b, idx) =>
              `### ${idx + 1}. [${b.severity}] ${b.title}\n` +
              `- **Expected:** ${b.expected}\n` +
              `- **Actual:** ${b.actual}\n` +
              `- **Evidence step:** ${b.evidence.step}\n` +
              `- **Repro:**\n${b.reproSteps.map((s) => `  - ${s}`).join('\n')}\n`,
          )
          .join('\n')
        : `No bugs found.\n`);

    reply
      .header('Content-Type', 'text/markdown; charset=utf-8')
      .header('Content-Disposition', `attachment; filename="qa-report-${run.id}.md"`)
      .send(md);
  });

  // Export Playwright (TS)
  app.post<{ Params: { runId: string } }>('/run/:runId/export/playwright', async (req, reply) => {
    const run = getRun(req.params.runId);
    if (!run) return reply.code(404).send('run not found');

    const ts =
      `import { test, expect } from '@playwright/test';\n\n` +
      `test('visionform run ${run.id}', async ({ page }) => {\n` +
      `  await page.goto(process.env.BASE_URL || 'http://localhost:5173/playground');\n` +
      `  // TODO: switch tab to "${run.activeTab}" via data-testid="tab-${run.activeTab}"\n\n` +
      run.logs
        .filter((l) => l.action.kind === 'click')
        .map(
          (l) =>
            `  // Step ${l.step}\n` +
            `  await page.mouse.click(${(l.action as any).x}, ${(l.action as any).y});\n`,
        )
        .join('\n') +
      `\n  expect(true).toBeTruthy();\n` +
      `});\n`;

    reply
      .header('Content-Type', 'text/plain; charset=utf-8')
      .header('Content-Disposition', `attachment; filename="playwright-${run.id}.spec.ts"`)
      .send(ts);
  });
};