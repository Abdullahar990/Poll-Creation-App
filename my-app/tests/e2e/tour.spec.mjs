// Pictures of every screen and state, for a person to look at. Run: TOUR=/some/folder npx playwright test tour --project=chromium-1440
import { expect, hero, KEY, LONG, newPoll, poll, samples, sheet, test } from './fixtures.mjs';

const OUT = process.env.TOUR;
test.skip(!OUT, 'set TOUR to a folder');
test.skip(({ viewport }) => viewport.width < 700, 'sets its own widths');
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

const SIZES = [[320, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]];
const down = (page, y = 1e6) => page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y);
const end = (page) => page.evaluate(() => { for (const el of document.querySelectorAll('dialog[open], dialog[open] *')) el.scrollTop = el.scrollHeight; });
const closed = (page) => page.getByRole('button', { name: /^Closed/ }).click();
const menu = (page) => page.getByRole('button', { name: 'Menu' }).click();
const create = async (page) => { await newPoll(page).click(); await expect(sheet(page)).toBeVisible(); };
const submit = (page) => sheet(page).getByRole('button', { name: 'Create poll' }).click();
const results = async (page) => { await closed(page); await page.locator('.row-poll').first().click(); await expect(sheet(page)).toBeVisible(); };
const lastResults = async (page) => { await closed(page); await page.locator('.row-poll').last().click(); await expect(sheet(page)).toBeVisible(); };
const vote = (page) => hero(page).locator('button.option').nth(1).click();
const fill = async (page, values) => { const inputs = sheet(page).locator('input'); for (const [i, v] of values.entries()) await inputs.nth(i).fill(v); };
const made = async (page) => { await create(page); await fill(page, ['Q'.repeat(140), 'A'.repeat(60), 'B'.repeat(60), 'C'.repeat(60), 'D'.repeat(60)]); await submit(page); };

const long = () => [
  poll(9, LONG, ['A'.repeat(60), 'Short', 'The computing society of the north campus and friends', 'None'], [1234, 5, 6, 7], { endsAt: Date.now() + 200000 }),
  ...samples(),
  poll(10, LONG, ['B'.repeat(60), 'C'.repeat(60), 'D', 'E'], [3, 3, 1, 0], { status: 'closed' }),
];
const noOpen = () => samples().filter((p) => p.status === 'closed');
const noClosed = () => samples().filter((p) => p.status === 'active');

// [polls to start with, how to get there]
const STATES = {
  fresh: [null, () => {}],
  open: [samples, () => {}],
  'open-scrolled': [samples, (page) => down(page, 300)],
  'open-bottom': [samples, down],
  voted: [samples, vote],
  'voted-scrolled': [samples, async (page) => { await vote(page); await down(page, 300); }],
  sorted: [samples, (page) => page.getByRole('button', { name: 'Sort by popularity' }).click()],
  long: [long, () => {}],
  'long-voted': [long, vote],
  'long-bottom': [long, down],
  'no-open': [noOpen, () => {}],
  nothing: [() => [], () => {}],
  closed: [samples, closed],
  'closed-long': [long, closed],
  'closed-empty': [noClosed, closed],
  menu: [samples, menu],
  'menu-scrolled': [samples, async (page) => { await down(page, 300); await menu(page); }],
  create: [samples, create],
  'create-end': [samples, async (page) => { await create(page); await end(page); }],
  'create-invalid': [samples, async (page) => { await create(page); await submit(page); }],
  'create-missing': [samples, async (page) => { await create(page); await fill(page, ['A question?', 'One']); await submit(page); }],
  'create-same': [samples, async (page) => { await create(page); await fill(page, ['A question?', 'One', 'One', 'Two', 'Three']); await submit(page); }],
  'create-long': [samples, async (page) => { await create(page); await fill(page, ['Q'.repeat(140), 'A'.repeat(60), 'B', 'C', 'D']); }],
  'created-long': [samples, made],
  'results-sheet': [samples, results],
  'results-none': [samples, lastResults],
  'results-long': [long, lastResults],
  'results-long-end': [long, async (page) => { await lastResults(page); await end(page); }],
  'not-found': [null, (page) => page.goto('/nothing-here')],
};

test('tour', async ({ browser, baseURL }) => {
  test.setTimeout(1_500_000);
  for (const colorScheme of ['light', 'dark']) {
    for (const [width, height] of SIZES) {
      for (const [name, [polls, open]] of Object.entries(STATES)) {
        const context = await browser.newContext({ baseURL, viewport: { width, height }, colorScheme, reducedMotion: 'reduce' });
        const page = await context.newPage();
        try {
          if (polls) await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [KEY, JSON.stringify(polls())]);
          await page.goto('/');
          await open(page);
          await page.evaluate(() => document.fonts.ready);
          await page.waitForTimeout(150);
          await page.screenshot({ path: `${OUT}/${name}__${width}-${colorScheme}.png` });
        } catch (e) {
          console.log(name, width, colorScheme, String(e).split('\n').slice(0, 3).join(' '));
        }
        await context.close();
      }
    }
  }
});
