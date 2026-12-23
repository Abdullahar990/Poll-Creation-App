export const percent = (votes, total) => (total ? Math.round((votes / total) * 100) : 0);

export function winnerInWords({ options, totalVotes }) {
  if (!totalVotes) return 'No votes';
  const top = Math.max(...options.map((o) => o.votes));
  const names = options.filter((o) => o.votes === top).map((o) => o.label);
  const share = `${percent(top, totalVotes)}%`;
  if (names.length === 1) return `${names[0]} won with ${share}`;
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} tied at ${share}`;
}

export const votesInWords = (n) => `${n} ${n === 1 ? 'vote' : 'votes'}`;
