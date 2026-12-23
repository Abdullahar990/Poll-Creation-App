import React from 'react';
import { useDispatch } from 'react-redux';
import { votePoll } from '../pollSlice836';
import usePollTimer from '../hooks/usePollTimer';
import { Clock } from 'lucide-react';

const PollCard = ({ poll }) => {
  const dispatch = useDispatch();
  const { timeLeft, isExpired } = usePollTimer(poll);

  const handleVote = (optionId) => {
    dispatch(votePoll({ pollId: poll.id, optionId }));
  };

  const formatTime = (seconds) => {
    if (seconds <= 0) return "00:00";
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="poll-card glass-panel flip-animation">
      <span className="poll-badge">{poll.category}</span>
      <h3 className="poll-question">{poll.question}</h3>
      
      <div className="poll-options">
        {poll.options.map(opt => {
          const percentage = poll.totalVotes === 0 ? 0 : Math.round((opt.votes / poll.totalVotes) * 100);
          
          return (
            <button
              key={opt.id}
              className={`vote-option ${poll.votedOptionId === opt.id ? 'voted' : ''}`}
              onClick={() => handleVote(opt.id)}
              disabled={Boolean(poll.votedOptionId) || isExpired}
            >
              {/* Progress Bar Background */}
              <div 
                className="vote-progress" 
                style={{ width: `${percentage}%` }}
              ></div>
              
              {/* Foreground Content */}
              <div className="vote-content">
                <span>{opt.label}{poll.votedOptionId === opt.id && <strong> ✓ Your vote</strong>}</span>
                <span>{percentage}% ({opt.votes})</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="poll-footer">
        <span>Total Votes: {poll.totalVotes}</span>
        <div className={`poll-timer ${isExpired ? 'expired' : ''}`}>
          <Clock size={14} />
          {isExpired ? (
            <span>00:00 (Closed)</span>
          ) : (
            <span>Ends In: {formatTime(timeLeft)}</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default PollCard;
