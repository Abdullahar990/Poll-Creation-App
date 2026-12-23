import { expectLinks } from '../checks.mjs';
import { expect, test } from './fixtures.mjs';

test('the page, its files and the demo notice are there', async ({ page, request }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expect(page).toHaveTitle(/Campus Polls/);
  await expect(page.getByRole('contentinfo')).toContainText('Student demo. Polls and votes are stored only in this browser.');
  await expectLinks(page, request);
  for (const file of ['/icon.svg', '/manifest.json', '/og.png', '/logo192.png', '/logo512.png']) expect((await request.get(file)).status(), file).toBe(200);
});
