import type { Page } from 'playwright';

export async function screenshotBase64(page: Page) {
  const buf = await page.screenshot({ type: 'png', fullPage: false })
  return buf.toString('base64');
}