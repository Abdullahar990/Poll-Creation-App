import { expectAccessible, expectLayout, expectTouchTargets, WIDTHS } from '../checks.mjs';
import { expect, hero, LONG, newPoll, once, poll, samples, seed, sheet, test } from './fixtures.mjs';

once();

const long = () => [
  poll(9, LONG, ['A'.repeat(60), 'Short', 'The computing society of the north campus and friends', 'None'], [1234, 5, 6, 7], { endsAt: Date.now() + 200000 }),
  ...samples(),
  poll(10, LONG, ['B'.repeat(60), 'C'.repeat(60), 'D', 'E'], [3, 3, 1, 0], { status: 'closed' }),
];
const closed = async (page) => page.getByRole('button', { name: /^Closed/ }).click();

// Every screen and open sheet: how to get there.
const SCREENS = {
  'open polls': async () => {},
  results: async (page) => { await hero(page).getByRole('button', { name: /Short/ }).click(); },
  'closed polls': closed,
  'results sheet': async (page) => { await closed(page); await page.locator('.row-poll').last().click(); await expect(sheet(page)).toBeVisible(); },
  'create sheet': async (page) => { await newPoll(page).click(); await sheet(page).getByRole('button', { name: 'Create poll' }).click(); },
  menu: async (page) => { await page.getByRole('button', { name: 'Menu' }).click(); },
};

for (const [name, open] of Object.entries(SCREENS)) {
  test(`${name}: layout and touch targets at every width`, async ({ page }) => {
    await seed(page, long());
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
      await page.goto('/');
      await open(page);
      await expectLayout(page);
      await expectTouchTargets(page);
      await page.evaluate(() => sessionStorage.clear()); // the next width starts from the seed again
    }
  });

  test(`${name}: axe in light and dark`, async ({ page }) => {
    await seed(page, long());
    await page.goto('/');
    await open(page);
    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await expectAccessible(page);
    }
  });
}

test('options are at least 56px high', async ({ page }) => {
  await seed(page, samples());
  await page.goto('/');
  for (const box of await page.locator('button.option:visible').evaluateAll((all) => all.map((b) => b.getBoundingClientRect().height))) {
    expect(box).toBeGreaterThanOrEqual(56);
  }
});
