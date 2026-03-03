import { z } from 'zod';
import type { ActionType } from '../core/runStore';

export const ActionSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('click'), x: z.number().int().min(0), y: z.number().int().min(0) }),
  z.object({ kind: z.literal('type'), x: z.number().int().min(0), y: z.number().int().min(0), text: z.string().min(1).max(500) }),
  z.object({ kind: z.literal('scroll'), dx: z.number().int(), dy: z.number().int() }),
  z.object({ kind: z.literal('press'), key: z.string().min(1).max(32) }),
  z.object({ kind: z.literal('wait'), ms: z.number().int().min(0).max(10000) }),
  z.object({ kind: z.literal('assert'), mode: z.enum(['textVisible', 'elementLikeVisible']), value: z.string().min(1).max(200) }),
  z.object({ kind: z.literal('done') }),
  z.object({ kind: z.literal('need_user_clarification'), question: z.string().min(1).max(200) })
]);

export function parseAction(input: unknown): ActionType {
  // ✅ ActionSchema matches ActionType shape
  return ActionSchema.parse(input) as ActionType;
}