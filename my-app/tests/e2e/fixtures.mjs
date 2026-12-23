import { expect, test as base } from '@playwright/test';
import { watch } from '../checks.mjs';

export { expect };

// Every test fails on console errors and failed requests.
export const test = base.extend({
  healthy: [async ({ page }, provide) => {
    const check = watch(page);
    await provide();
    check();
  }, { auto: true }],
});

// Checks that set their own window size run once, in the desktop project.
export const once = () => test.skip(({ viewport }) => viewport.width < 700, 'sets its own widths');

export const KEY = 'campus-voice-polls';
export const poll = (id, question, labels, votes, extra = {}) => ({
  id,
  question,
  options: labels.map((label, i) => ({ id: `o${i}`, label, votes: votes[i] })),
  totalVotes: votes.reduce((a, b) => a + b, 0),
  status: 'active',
  category: 'General',
  createdAt: id,
  ...extra,
});

export const LONG = 'Which of these extremely long society names should host the welcome week fair on the main lawn this spring semester, rain or shine?';

// Stored before the first load only, so a reload keeps what the test did.
export async function seed(page, polls) {
  await page.addInitScript(([key, value]) => {
    if (!sessionStorage.getItem('seeded')) localStorage.setItem(key, value);
    sessionStorage.setItem('seeded', '1');
  }, [KEY, JSON.stringify(polls)]);
}

export const samples = (now = Date.now()) => [
  poll(1, 'Best study spot on campus?', ['Library', 'Cafeteria', 'Lawn', 'Lab'], [12, 18, 5, 8], { endsAt: now + 240000 }),
  poll(2, "Rate today's cafeteria food", ['Amazing', 'Good', 'Meh', 'Terrible'], [30, 45, 12, 8], { status: 'closed' }),
  poll(3, 'Where should the class trip go?', ['Hills', 'Beach', 'Old city', 'Museum'], [3, 9, 1, 0], { endsAt: now + 180000 }),
  poll(4, 'Did anyone vote here?', ['Yes', 'No', 'Maybe', 'Later'], [0, 0, 0, 0], { status: 'closed' }),
];

export const hero = (page) => page.locator('.poll.hero');
export const sheet = (page) => page.locator('dialog.sheet');
export const newPoll = (page) => page.getByRole('button', { name: 'New poll' }).filter({ visible: true });
