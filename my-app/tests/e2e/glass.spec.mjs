import { expectBlur, expectGlassContrast, expectScrollbars, expectSheetKeyboard, withoutBackdropFilter } from '../checks.mjs';
import { expect, hero, newPoll, samples, seed, sheet, test } from './fixtures.mjs';

for (const colorScheme of ['light', 'dark']) {
  test(`${colorScheme}: text keeps its contrast on the bar, filter, menu and sheets`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await seed(page, samples());
    await page.goto('/');
    await expectGlassContrast(page, 'header.top');
    await expectGlassContrast(page, '.segmented');
    await page.getByRole('button', { name: 'Menu' }).click();
    await expectGlassContrast(page, '.menu');
    await page.keyboard.press('Escape');
    await newPoll(page).click();
    await expectGlassContrast(page, 'dialog.sheet');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: /^Closed/ }).click();
    await page.locator('.row-poll').first().click();
    await expectGlassContrast(page, 'dialog.sheet');
  });
}

test('keyboard: the sheets hold focus and Esc returns it', async ({ page }) => {
  await seed(page, samples());
  await page.goto('/');
  await expectSheetKeyboard(page, newPoll(page), sheet(page));
  await page.getByRole('button', { name: /^Closed/ }).click();
  await expectSheetKeyboard(page, page.locator('.row-poll').first(), sheet(page));
});

test('keyboard: the menu takes focus and Esc gives it back', async ({ page }) => {
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Menu' });
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('switch', { name: 'Dark appearance' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
});

// A vote and a new-poll sheet, with a preference switched on.
async function use(page) {
  await seed(page, samples());
  await page.goto('/');
  await hero(page).getByRole('button', { name: 'Library' }).click();
  await expect(hero(page).getByRole('button', { name: /Library.*Your vote.*30%/ })).toBeDisabled();
  await newPoll(page).click();
  await expect(sheet(page)).toBeVisible();
}
const solid = (page) => page.locator('header.top').evaluate((el) => {
  const s = getComputedStyle(el);
  return s.backdropFilter === 'none' || s.webkitBackdropFilter === 'none';
});

test('reduced motion: nothing animates, the result is there at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await use(page);
  expect(await page.locator('.option-bar').first().evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration))).toBeLessThan(0.01);
});

test('more contrast: solid bar', async ({ page }) => {
  await page.emulateMedia({ contrast: 'more' });
  await use(page);
  expect(await solid(page)).toBe(true);
});

test('forced colours: the bar is outlined and voting works', async ({ page, browserName }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await use(page);
  // WebKit has no forced-colours mode to switch on.
  if (browserName === 'webkit') return;
  expect(await page.locator('header.top').evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe('solid');
});

test('reduced transparency: solid bar, no lens', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium can emulate this preference');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] });
  await use(page);
  expect(await solid(page)).toBe(true);
  await expect(page.locator('body > svg filter')).toHaveCount(0);
});

test('no backdrop-filter: solid bar', async ({ page }) => {
  await withoutBackdropFilter(page);
  await use(page);
  expect(await solid(page)).toBe(true);
});

for (const colorScheme of ['light', 'dark']) {
  test(`${colorScheme}: the glass still blurs when the lens cannot draw`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await seed(page, samples());
    await page.goto('/');
    await expectBlur(page, 'header.top');
    await expectBlur(page, '.segmented.glass');
    await page.getByRole('button', { name: 'Menu' }).click();
    await expectBlur(page, '.menu');
    await page.keyboard.press('Escape');
    await newPoll(page).click();
    await expectBlur(page, 'dialog.sheet');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: /^Closed/ }).click();
    await page.locator('.row-poll').first().click();
    await expectBlur(page, 'dialog.sheet');
  });
}

test('no raw scrollbars on the page or in the sheets, and views do not shift sideways', async ({ page }) => {
  await seed(page, samples());
  await page.goto('/');
  await expectScrollbars(page);
  // Short and long views keep the same room for the scrollbar, so nothing jumps.
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollbarGutter)).toBe('stable');
  for (const [width, height] of [[390, 844], [320, 640]]) {
    await page.setViewportSize({ width, height });
    await newPoll(page).click();
    await expectScrollbars(page);
    await page.keyboard.press('Escape');
  }
  await page.getByRole('button', { name: /^Closed/ }).click();
  await page.locator('.row-poll').first().click();
  await expectScrollbars(page);
});
