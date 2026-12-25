import { expect, hero, newPoll, seed, samples, sheet, test } from './fixtures.mjs';

test('a first visit shows the open poll, and a vote turns it into results that stay', async ({ page }) => {
  await page.goto('/');
  await expect(hero(page).getByRole('heading', { name: 'Best programming language to learn first?' })).toBeVisible();
  await expect(hero(page)).not.toContainText('%');
  await hero(page).getByRole('button', { name: /Python/ }).click();
  await expect(hero(page).getByRole('button', { name: /Python.*Your vote.*43%.*19 votes/ })).toBeDisabled();
  await expect(hero(page).getByRole('status')).toHaveText('You voted');
  await expect(hero(page).getByRole('heading')).toBeFocused();
  await page.reload();
  await expect(hero(page).getByRole('button', { name: /Python.*Your vote/ })).toBeDisabled();
});

test('create a poll, land on it and vote', async ({ page }) => {
  await seed(page, samples());
  await page.goto('/');
  await newPoll(page).click();
  await sheet(page).getByLabel('Poll Question').fill('Tea or coffee break?');
  for (const [i, label] of ['Tea', 'Coffee', 'Juice', 'Water'].entries()) await sheet(page).getByLabel(`Option ${i + 1}`).fill(label);
  await sheet(page).getByRole('button', { name: 'Create poll' }).click();
  await expect(sheet(page)).toHaveCount(0);
  const heading = page.getByRole('heading', { name: 'Tea or coffee break?' });
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  const card = page.locator('.poll', { has: heading });
  await card.getByRole('button', { name: 'Tea', exact: true }).click();
  await expect(card.getByRole('button', { name: /Tea.*100%.*1 vote/ })).toBeDisabled();
});

test('closed polls say who won and open with all results', async ({ page }) => {
  await seed(page, samples());
  await page.goto('/');
  await page.getByRole('button', { name: /^Closed/ }).click();
  await expect(page.getByRole('button', { name: /cafeteria food/ })).toContainText('Good won with 47%');
  await expect(page.getByRole('button', { name: /Did anyone/ })).toContainText('No votes');
  await page.getByRole('button', { name: /cafeteria food/ }).click();
  await expect(sheet(page).getByRole('listitem')).toHaveCount(4);
  await expect(sheet(page)).toContainText('95 votes');
  await sheet(page).getByRole('button', { name: 'Close' }).click();
  await expect(sheet(page)).toHaveCount(0);
});

test('sort by popularity makes the most voted open poll the hero', async ({ page }) => {
  const [first, , third] = samples();
  await seed(page, [third, first]);
  await page.goto('/');
  await expect(hero(page)).toContainText('class trip');
  await page.getByRole('button', { name: 'Sort by popularity' }).click();
  await expect(hero(page)).toContainText('study spot');
});

test('a poll that runs out moves to Closed, also while Closed is shown', async ({ page }) => {
  await page.clock.install();
  await seed(page, samples(Date.now()));
  await page.goto('/');
  await page.getByRole('button', { name: /^Closed/ }).click();
  await page.clock.runFor(5 * 60 * 1000);
  await expect(page.getByRole('button', { name: /study spot/ })).toContainText('Cafeteria won with 42%');
  await page.getByRole('button', { name: /^Open/ }).click();
  await expect(page.getByText('No open polls right now.')).toBeVisible();
});

test('dark appearance is remembered', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('switch', { name: 'Dark appearance' }).check();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('options carry a circle until the vote, then only the chosen one', async ({ page }) => {
  await seed(page, samples());
  await page.goto('/');
  const marks = hero(page).locator('.option-mark:visible');
  await expect(marks).toHaveCount(4);
  await hero(page).getByRole('button', { name: 'Lawn' }).click();
  await expect(marks).toHaveCount(1);
});

test('the filter keeps its distance from the hero, with sort in the same row', async ({ page }) => {
  await page.goto('/');
  const filter = await page.getByRole('group', { name: 'Show' }).boundingBox();
  const sort = await page.getByRole('button', { name: 'Sort by popularity' }).boundingBox();
  const card = await hero(page).boundingBox();
  expect(card.y - (filter.y + filter.height)).toBeGreaterThanOrEqual(16);
  expect(Math.abs(sort.y + sort.height / 2 - (filter.y + filter.height / 2))).toBeLessThan(2);
});

test('New poll stays in the bar and never lies over a poll, also in Inter', async ({ page, viewport }) => {
  await seed(page, samples());
  await page.goto('/');
  await page.addStyleTag({ content: '* { font-family: Inter, sans-serif !important }' });
  await page.evaluate(() => document.fonts.ready);
  for (const width of viewport.width < 700 ? [320, 390, 430] : [768, 1440]) {
    await page.setViewportSize({ width, height: 700 });
    await page.evaluate(() => scrollTo({ top: 300, behavior: 'instant' }));
    const [bar, button, brand] = await Promise.all([page.locator('header.top'), newPoll(page), page.locator('.brand')].map((l) => l.boundingBox()));
    expect(button.y, `${width}px`).toBeGreaterThanOrEqual(bar.y);
    expect(button.y + button.height, `${width}px`).toBeLessThanOrEqual(bar.y + bar.height);
    expect(button.x, `${width}px`).toBeGreaterThanOrEqual(brand.x + brand.width);
    expect((await page.getByRole('button', { name: 'Menu' }).boundingBox()).width, `${width}px menu`).toBe(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width}px sideways`).toBeLessThanOrEqual(0);
  }
});

test('a selection that ends outside the sheet does not close it, a press outside does', async ({ page }) => {
  await page.goto('/');
  await newPoll(page).click();
  const input = sheet(page).getByLabel('Poll Question');
  await input.fill('Kept');
  const field = await input.boundingBox();
  await page.mouse.move(field.x + 40, field.y + field.height / 2);
  await page.mouse.down();
  await page.mouse.move(3, 3, { steps: 6 }); // the corner is outside every sheet
  await page.mouse.up();
  await expect(input).toHaveValue('Kept');
  await page.mouse.click(3, 3);
  await expect(sheet(page)).toHaveCount(0);
});
