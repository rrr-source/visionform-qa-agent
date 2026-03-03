import { getGeminiModel } from './geminiClient';
import { buildPlannerPrompt, buildMemory } from './prompt';
import { parseAction } from './schema';
import type { ActionType, RunState } from '../core/runStore';

function extractJson(text: string): unknown {
  // Gemini иногда оборачивает в лишний текст — вырезаем первый JSON объект.
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  const slice = text.slice(start, end + 1);
  return JSON.parse(slice);
}

export async function planNextAction(params: {
  run: RunState;
  screenshotBase64: string;
  hints: { label: string; x: number; y: number }[];
}): Promise<ActionType> {
  const { run, screenshotBase64, hints } = params;

  const model = getGeminiModel();

  const prompt = buildPlannerPrompt(run);
  const memory = buildMemory(run, 5);

  let raw = '';

  try {
    const result = await model.generateContent([
      { text: prompt },
      { text: `Last steps memory (JSON): ${memory}` },
      { text: `Click hints (use these exact coordinates when possible): ${JSON.stringify(hints)}` },
      {
        inlineData: { mimeType: 'image/png', data: screenshotBase64 }
      }
    ]);

    raw = result.response.text();
  } catch (e: any) {
    const msg = String(e?.message || e);
    // 429 / rate limit -> backoff
    if (msg.includes('429') || msg.toLowerCase().includes('too many requests')) {
      return parseAction({ kind: 'wait', ms: 1500 });
    }
    return parseAction({ kind: 'wait', ms: 700 });
  }

  const json = extractJson(raw);
  if (!json) {
    // safe fallback
    return parseAction({ kind: 'wait', ms: 400 });
  }

  try {
    return parseAction(json);
  } catch {
    // safe fallback
    return parseAction({ kind: 'wait', ms: 400 });
  }
}