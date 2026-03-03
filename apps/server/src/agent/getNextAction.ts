// ✅ modify this component/file: apps/server/src/agent/getNextAction.ts

import type { ActionType, RunState } from '../core/runStore';
import { planNextAction } from './planner';
import { parseAction } from './schema';

function fallbackAction(run: RunState, step: number): ActionType {
  const x = 520;
  const y1 = 320;
  const y2 = 390;

  if (run.activeTab === 'signup') {
    if (step === 1) return parseAction({ kind: 'click', x, y: y1 });
    if (step === 2) return parseAction({ kind: 'type', x, y: y1, text: 'test@example.com' });
    if (step === 3) return parseAction({ kind: 'press', key: 'Tab' });
    if (step === 4) return parseAction({ kind: 'type', x, y: y2, text: 'Password123!' });
    return parseAction({ kind: 'press', key: 'Enter' });
  }

  if (run.activeTab === 'contact') {
    if (step === 1) return parseAction({ kind: 'click', x, y: y1 });
    if (step === 2) return parseAction({ kind: 'type', x, y: y1, text: 'Test' });
    if (step === 3) return parseAction({ kind: 'press', key: 'Tab' });
    if (step === 4) return parseAction({ kind: 'type', x, y: y2, text: 'test@example.com' });
    return parseAction({ kind: 'press', key: 'Tab' });
  }

  // checkout
  if (step === 1) return parseAction({ kind: 'click', x, y: y1 });
  if (step === 2) return parseAction({ kind: 'type', x, y: y1, text: 'Test Address' });
  if (step === 3) return parseAction({ kind: 'press', key: 'Tab' });
  if (step === 4) return parseAction({ kind: 'type', x, y: y2, text: 'Test City' });
  return parseAction({ kind: 'press', key: 'Tab' });
}

export async function getNextAction(params: {
  run: RunState;
  step: number;
  screenshotBefore: string;
}): Promise<ActionType> {
  const { run, step, screenshotBefore } = params;

  if (step > 20) return parseAction({ kind: 'done' });

  // hard timeout around Gemini planning
  const timeoutMs = 9000;

  let planned: ActionType | null = null;

  try {
    planned = await Promise.race([
      planNextAction({
        run,
        screenshotBase64: screenshotBefore,
      }),
      new Promise<ActionType>((_, reject) =>
        setTimeout(() => reject(new Error('GEMINI_TIMEOUT')), timeoutMs),
      ),
    ]);
  } catch {
    planned = null;
  }

  if (!planned) return fallbackAction(run, step);

  // ✅ forbid "wait spam" (convert wait -> deterministic human action)
  if (planned.kind === 'wait') {
    return fallbackAction(run, step);
  }

  // ✅ if model is unsure — still do something deterministic
  if (planned.kind === 'need_user_clarification') {
    return fallbackAction(run, step);
  }

  return planned;
}