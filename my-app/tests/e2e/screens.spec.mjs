import { expect, hero, newPoll, samples, seed, test } from './fixtures.mjs';

// Fixed day and fixed data, so only a change to the interface changes a picture.
const NOW = new Date('2027-01-15T12:00:00Z');

async function shot(page, name) {
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveScreenshot(`${name}.png`);
}

for (const colorScheme of ['light', 'dark']) {
  test(`@screens ${colorScheme}`, async ({ page }) => {
    await page.clock.setFixedTime(NOW);
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme });
    await seed(page, samples(NOW.getTime()));
    await page.goto('/');
    await shot(page, `open-${colorScheme}`);
    await hero(page).getByRole('button', { name: 'Cafeteria' }).click();
    await shot(page, `voted-${colorScheme}`);
    await page.evaluate(() => scrollTo({ top: 300, behavior: 'instant' }));
    await shot(page, `scrolled-${colorScheme}`);
    await page.getByRole('button', { name: 'Menu' }).click();
    await shot(page, `menu-${colorScheme}`);
    await page.keyboard.press('Escape');
    await newPoll(page).click();
    await shot(page, `create-${colorScheme}`);
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: /^Closed/ }).click();
    await shot(page, `closed-${colorScheme}`);
    await page.locator('.row-poll').first().click();
    await shot(page, `results-${colorScheme}`);
  });
}
