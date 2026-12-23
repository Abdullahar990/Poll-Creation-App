import { expect, KEY, newPoll, sheet, test } from './fixtures.mjs';

test('the form says what is wrong next to the field, and counts near the limit', async ({ page }) => {
  await page.goto('/');
  await newPoll(page).click();
  const create = sheet(page).getByRole('button', { name: 'Create poll' });
  const question = sheet(page).getByLabel('Poll Question');
  await create.click();
  await expect(sheet(page).getByRole('alert')).toHaveText('Please enter a question.');
  await expect(question).toBeFocused();
  await expect(sheet(page).locator('.counter')).toHaveCount(0);
  await question.fill('q'.repeat(130));
  await expect(sheet(page).locator('.counter')).toHaveText('10 left');
  await create.click();
  await expect(sheet(page).getByRole('alert')).toHaveText('Please fill in all 4 options.');
  for (const [i, label] of ['Rice', ' rice ', 'Soup', 'Salad'].entries()) await sheet(page).getByLabel(`Option ${i + 1}`).fill(label);
  await create.click();
  await expect(sheet(page).getByRole('alert')).toHaveText('Options must all be different.');
  await expect(sheet(page).getByLabel('Option 2')).toBeFocused();
});

test('broken saved data falls back to the sample polls', async ({ page }) => {
  await page.addInitScript((key) => localStorage.setItem(key, 'not json'), KEY);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /programming language/ })).toBeVisible();
});

test('blocked storage: voting still works', async ({ page }) => {
  await page.addInitScript(() => {
    const blocked = () => { throw new Error('blocked'); };
    Storage.prototype.getItem = blocked;
    Storage.prototype.setItem = blocked;
  });
  await page.goto('/');
  await page.getByRole('button', { name: /Java$/ }).first().click();
  await expect(page.getByText('44 votes')).toBeVisible();
});

test('a new sheet shows no error before a submit', async ({ page }) => {
  await page.goto('/');
  await newPoll(page).click();
  await sheet(page).getByLabel('Poll Question').focus();
  await sheet(page).getByLabel('Option 1').focus();
  await expect(sheet(page).getByRole('alert')).toHaveCount(0);
});
