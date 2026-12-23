import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { votePoll, POLL_MS } from '../pollSlice836';
import usePollTimer from '../hooks/usePollTimer';
import { votesInWords } from '../results';
import Option from './Option';

const clock = (seconds) =>
  [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, '0')).join(':');

const PollCard = ({ poll, hero, reveal, onRevealed }) => {
  const dispatch = useDispatch();
  const { timeLeft, isExpired } = usePollTimer(poll);
  const title = useRef(null);
  const Title = hero ? 'h2' : 'h3';
  const voted = Boolean(poll.votedOptionId);

  // A poll that was just created comes into view and takes focus.
  useEffect(() => {
    if (!reveal) return;
    title.current.scrollIntoView?.({ block: 'center' });
    title.current.focus({ preventScroll: true });
    onRevealed();
  }, [reveal, onRevealed]);

  const vote = (optionId) => {
    dispatch(votePoll({ pollId: poll.id, optionId }));
    // The buttons turn disabled, so focus would be lost.
    title.current.focus({ preventScroll: true });
  };

  return (
    <article className={`poll${hero ? ' hero' : ''}`}>
      {poll.category !== 'General' && <p className="poll-meta">{poll.category}</p>}
      <Title ref={title} tabIndex={-1} className="poll-question">{poll.question}</Title>

      <div className="options">
        {poll.options.map((option) => (
          <Option
            key={option.id}
            as="button"
            type="button"
            option={option}
            total={poll.totalVotes}
            mine={poll.votedOptionId === option.id}
            results={voted || isExpired}
            disabled={voted || isExpired}
            onClick={() => vote(option.id)}
          />
        ))}
      </div>

      <div className="poll-foot">
        <span>{votesInWords(poll.totalVotes)}</span>
        <span role="status">{voted ? 'You voted' : ''}</span>
        <span className="timer">
          <svg className="ring" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <circle cx="12" cy="12" r="9" pathLength="1" strokeDasharray={`${Math.min(timeLeft / (POLL_MS / 1000), 1)} 1`} />
          </svg>
          <span>{isExpired ? 'Closed' : `${clock(timeLeft)} left`}</span>
        </span>
      </div>
    </article>
  );
};

export default PollCard;
