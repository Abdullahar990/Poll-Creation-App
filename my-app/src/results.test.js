import { percent, winnerInWords } from './results';

const poll = (...votes) => ({
  options: votes.map((v, i) => ({ id: `${i}`, label: 'ABCD'[i], votes: v })),
  totalVotes: votes.reduce((a, b) => a + b, 0),
});

test('percent rounds, and is 0 without votes', () => {
  expect(percent(45, 95)).toBe(47);
  expect(percent(0, 0)).toBe(0);
});

test('closed polls name the winner, a tie or no votes in words', () => {
  expect(winnerInWords(poll(30, 45, 12, 8))).toBe('B won with 47%');
  expect(winnerInWords(poll(2, 2, 1, 0))).toBe('A and B tied at 40%');
  expect(winnerInWords(poll(1, 1, 1, 0))).toBe('A, B and C tied at 33%');
  expect(winnerInWords(poll(0, 0, 0, 0))).toBe('No votes');
});
