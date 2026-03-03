import type { Page } from 'playwright';

type FormTab = 'checkout' | 'signup' | 'contact';

function tabTestId(tab: FormTab) {
  return `tab-${tab}`; // matches apps/shared/contract/selectors.ts
}

export async function switchTab(page: Page, tab: FormTab) {
  const id = tabTestId(tab);
  await page.locator(`[data-testid="${id}"]`).click({ timeout: 5000 });
}