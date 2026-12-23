import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { votesInWords, winnerInWords } from '../results';
import Option from './Option';
import Sheet from './Sheet';

export default function ClosedPolls({ polls }) {
  const [openId, setOpenId] = useState(null);
  const open = polls.find((p) => p.id === openId);

  if (!polls.length) return <p className="empty">No closed polls yet.</p>;
  return (
    <>
      <ul className="rows">
        {polls.map((poll) => (
          <li key={poll.id}>
            <button type="button" className="row-poll" aria-haspopup="dialog" onClick={() => setOpenId(poll.id)}>
              <span className="row-text">
                <span className="row-question">{poll.question}</span>
                <span className="row-winner">{winnerInWords(poll)}</span>
              </span>
              <span className="row-votes">{votesInWords(poll.totalVotes)}</span>
              <ChevronRight className="icon" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      {open && (
        <Sheet title={open.question} onClose={() => setOpenId(null)}>
          <div className="sheet-panel">
            <p className="winner">{winnerInWords(open)}</p>
            <ul className="options">
              {open.options.map((option) => (
                <li key={option.id}>
                  <Option option={option} total={open.totalVotes} mine={open.votedOptionId === option.id} results />
                </li>
              ))}
            </ul>
            <p className="poll-foot">{votesInWords(open.totalVotes)}</p>
          </div>
        </Sheet>
      )}
    </>
  );
}
