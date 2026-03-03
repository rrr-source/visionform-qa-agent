import type { Page } from 'playwright';
import type { ActionType } from '../core/runStore';

export async function executeAction(page: Page, action: ActionType) {
  switch (action.kind) {
    case 'click': {
      await page.mouse.click(action.x, action.y);
      return;
    }
    case 'type': {
      await page.mouse.click(action.x, action.y);
      await page.keyboard.type(action.text, { delay: 5 });
      return;
    }
    case 'scroll': {
      await page.mouse.wheel(action.dx, action.dy);
      return;
    }
    case 'press': {
      await page.keyboard.press(action.key);
      return;
    }
    case 'wait': {
      await page.waitForTimeout(action.ms);
      return;
    }
    case 'assert': {
      // пока "визуально" не делаем: просто заглушка для будущего
      // позже сюда добавим эвристику (например текст на скрине через Gemini grounding)
      return;
    }
    case 'done':
    case 'need_user_clarification': {
      return;
    }
  }
}